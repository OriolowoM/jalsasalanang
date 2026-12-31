import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole } from '../middleware/auth';
import {
  buildMediaAltText,
  reconcileCategoryMedia,
  recomputeCategoryStats,
  resolveCategoryCoversMap,
  resolveDaySortOrder,
  sanitizeGallerySlug,
  verifySyncToken,
} from '../lib/gallery-helpers';
import { presignR2GetObject, sanitizeDownloadFilename } from '../services/storage';

export const galleryEventsRouter = Router();

// Simple in-memory rate limiters (safe per Passenger worker, zero extra deps)
const downloadHits = new Map<string, { count: number; resetAt: number }>();
const syncTriggerHits = new Map<string, number>();

function checkDownloadRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const maxPerMin = 60;
  const entry = downloadHits.get(ip);
  if (!entry || entry.resetAt <= now) {
    downloadHits.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxPerMin) return false;
  entry.count++;
  return true;
}

function serializeBigInt<T>(value: T): T {
  return JSON.parse(
    JSON.stringify(value, (_k, v) => (typeof v === 'bigint' ? v.toString() : v))
  );
}

function requireSyncToken(req: Request, res: Response, next: NextFunction): void {
  const provided = req.header('x-gallery-sync-token');
  if (!verifySyncToken(provided)) {
    res.status(401).json({ success: false, message: 'Invalid or missing sync token.' });
    return;
  }
  next();
}

const ADMIN_ROLES = ['super_administrator', 'editor_in_chief', 'media_editor'] as const;

// ------------------------------------------------------------------
// PUBLIC READ ENDPOINTS
// ------------------------------------------------------------------

// GET /api/v1/gallery/events
galleryEventsRouter.get('/events', async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const events = await prisma.galleryEvent.findMany({
      where: { isActive: true },
      orderBy: [{ createdAt: 'desc' }],
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        heroDriveFileId: true,
        editionId: true,
        edition: { select: { year: true, editionNumber: true, themeEnglish: true, dates: true } },
      },
    });

    const data = await Promise.all(
      events.map(async (ev) => {
        const [sessionCount, photoCount, heroMedia] = await Promise.all([
          prisma.galleryCategory.count({
            where: {
              eventId: ev.id,
              level: 'SESSION',
              isDeletedInDrive: false,
              isHiddenByAdmin: false,
              photoCount: { gt: 0 },
              parent: { isDeletedInDrive: false, isHiddenByAdmin: false },
            },
          }),
          prisma.galleryMedia.count({
            where: {
              eventId: ev.id,
              isDeletedInDrive: false,
              isHiddenByAdmin: false,
              isDuplicate: false,
              category: {
                isDeletedInDrive: false,
                isHiddenByAdmin: false,
                parent: { isDeletedInDrive: false, isHiddenByAdmin: false },
              },
            },
          }),
          ev.heroDriveFileId
            ? prisma.galleryMedia.findFirst({
                where: {
                  driveFileId: ev.heroDriveFileId,
                  eventId: ev.id,
                  isDeletedInDrive: false,
                  isHiddenByAdmin: false,
                  isDuplicate: false,
                  category: {
                    isDeletedInDrive: false,
                    isHiddenByAdmin: false,
                    parent: { isDeletedInDrive: false, isHiddenByAdmin: false },
                  },
                },
                select: { thumbUrl: true, largeUrl: true, ogUrl: true },
              })
            : Promise.resolve(null),
        ]);

        let resolvedHero = heroMedia;
        if (!resolvedHero) {
          resolvedHero = await prisma.galleryMedia.findFirst({
            where: {
              eventId: ev.id,
              isDeletedInDrive: false,
              isHiddenByAdmin: false,
              isDuplicate: false,
              category: {
                isDeletedInDrive: false,
                isHiddenByAdmin: false,
                parent: { isDeletedInDrive: false, isHiddenByAdmin: false },
              },
            },
            orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
            select: { thumbUrl: true, largeUrl: true, ogUrl: true },
          });
        }

        return {
          ...ev,
          sessionCount,
          photoCount,
          heroThumbUrl: resolvedHero?.thumbUrl ?? null,
          heroLargeUrl: resolvedHero?.largeUrl ?? null,
          heroOgUrl: resolvedHero?.ogUrl ?? null,
        };
      })
    );

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/gallery/:eventSlug/structure
galleryEventsRouter.get('/:eventSlug/structure', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { eventSlug } = req.params;
    const event = await prisma.galleryEvent.findFirst({
      where: { slug: eventSlug, isActive: true },
      include: {
        edition: { select: { year: true, editionNumber: true, themeEnglish: true, dates: true, venue: true } },
      },
    });

    if (!event) {
      res.status(404).json({ success: false, message: 'Gallery event not found.' });
      return;
    }

    const days = await prisma.galleryCategory.findMany({
      where: {
        eventId: event.id,
        level: 'DAY',
        isDeletedInDrive: false,
        isHiddenByAdmin: false,
      },
      orderBy: [{ sortOrder: 'asc' }, { driveName: 'asc' }],
      include: {
        children: {
          where: {
            level: 'SESSION',
            isDeletedInDrive: false,
            isHiddenByAdmin: false,
          },
          orderBy: [{ sortOrder: 'asc' }, { driveName: 'asc' }],
        },
      },
    });

    const allCats = days.flatMap((d) => [d, ...d.children]);
    const coversMap = await resolveCategoryCoversMap(
      allCats.map((c) => ({
        id: c.id,
        customCoverFileId: c.customCoverFileId,
        autoCoverFileId: c.autoCoverFileId,
        level: c.level,
      }))
    );

    const formattedDays = days.map((day) => {
      const sessions = day.children.map((s) => {
        const cover = coversMap.get(s.id);
        return {
          id: s.id,
          slug: s.slug,
          name: s.displayNameOverride || s.driveName,
          driveName: s.driveName,
          photoCount: s.photoCount,
          sortOrder: s.sortOrder,
          coverDriveFileId: cover?.driveFileId ?? null,
          coverThumbUrl: cover?.thumbUrl ?? null,
          coverOgUrl: cover?.ogUrl ?? null,
        };
      });
      const dayPhotoCount = sessions.reduce((sum, s) => sum + s.photoCount, 0);
      const dayCover = coversMap.get(day.id) ?? (sessions.find((s) => s.coverThumbUrl)
        ? {
            driveFileId: sessions.find((s) => s.coverThumbUrl)!.coverDriveFileId!,
            thumbUrl: sessions.find((s) => s.coverThumbUrl)!.coverThumbUrl!,
            ogUrl: sessions.find((s) => s.coverThumbUrl)!.coverOgUrl!,
          }
        : undefined);

      return {
        id: day.id,
        slug: day.slug,
        name: day.displayNameOverride || day.driveName,
        driveName: day.driveName,
        sortOrder: day.sortOrder,
        photoCount: dayPhotoCount,
        coverThumbUrl: dayCover?.thumbUrl ?? null,
        coverOgUrl: dayCover?.ogUrl ?? null,
        sessions,
      };
    });

    const totalPhotos = formattedDays.reduce((sum, d) => sum + d.photoCount, 0);
    const totalSessions = formattedDays.reduce(
      (sum, d) => sum + d.sessions.filter((s) => s.photoCount > 0).length,
      0
    );
    const defaultDay = formattedDays.find((d) => d.photoCount > 0) ?? formattedDays[0] ?? null;

    let heroMedia: { driveFileId: string; thumbUrl: string; largeUrl: string; ogUrl: string } | null = null;
    if (event.heroDriveFileId) {
      heroMedia = await prisma.galleryMedia.findFirst({
        where: {
          driveFileId: event.heroDriveFileId,
          eventId: event.id,
          isDeletedInDrive: false,
          isHiddenByAdmin: false,
          isDuplicate: false,
          category: {
            isDeletedInDrive: false,
            isHiddenByAdmin: false,
            parent: { isDeletedInDrive: false, isHiddenByAdmin: false },
          },
        },
        select: { driveFileId: true, thumbUrl: true, largeUrl: true, ogUrl: true },
      });
    }
    if (!heroMedia) {
      const firstCoverSession = formattedDays.flatMap((d) => d.sessions).find((s) => s.coverDriveFileId);
      if (firstCoverSession?.coverDriveFileId) {
        heroMedia = await prisma.galleryMedia.findFirst({
          where: { driveFileId: firstCoverSession.coverDriveFileId },
          select: { driveFileId: true, thumbUrl: true, largeUrl: true, ogUrl: true },
        });
      }
    }

    res.json({
      success: true,
      data: {
        event: {
          id: event.id,
          slug: event.slug,
          title: event.title,
          subtitle: event.subtitle,
          edition: event.edition,
          totalPhotos,
          totalSessions,
          defaultDaySlug: defaultDay?.slug ?? null,
          heroThumbUrl: heroMedia?.thumbUrl ?? null,
          heroLargeUrl: heroMedia?.largeUrl ?? null,
          heroOgUrl: heroMedia?.ogUrl ?? null,
        },
        days: formattedDays,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/gallery/:eventSlug/:daySlug/:categorySlug/media?page=1&limit=40
galleryEventsRouter.get(
  '/:eventSlug/:daySlug/:categorySlug/media',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { eventSlug, daySlug, categorySlug } = req.params;
      const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '40'), 10) || 40));
      const skip = (page - 1) * limit;

      const event = await prisma.galleryEvent.findFirst({
        where: { slug: eventSlug, isActive: true },
        select: { id: true, slug: true, title: true },
      });
      if (!event) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      const day = await prisma.galleryCategory.findFirst({
        where: {
          eventId: event.id,
          level: 'DAY',
          slug: daySlug,
          isDeletedInDrive: false,
          isHiddenByAdmin: false,
        },
        select: { id: true, slug: true, driveName: true, displayNameOverride: true },
      });
      if (!day) {
        res.status(404).json({ success: false, message: 'Event day not found.' });
        return;
      }

      const session = await prisma.galleryCategory.findFirst({
        where: {
          eventId: event.id,
          parentId: day.id,
          level: 'SESSION',
          slug: categorySlug,
          isDeletedInDrive: false,
          isHiddenByAdmin: false,
        },
        select: {
          id: true,
          slug: true,
          driveName: true,
          displayNameOverride: true,
          customCoverFileId: true,
          autoCoverFileId: true,
          level: true,
        },
      });
      if (!session) {
        res.status(404).json({ success: false, message: 'Gallery session not found.' });
        return;
      }

      const where = {
        categoryId: session.id,
        isDeletedInDrive: false,
        isHiddenByAdmin: false,
        isDuplicate: false,
      };

      const [total, items] = await Promise.all([
        prisma.galleryMedia.count({ where }),
        prisma.galleryMedia.findMany({
          where,
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
          skip,
          take: limit,
          select: {
            driveFileId: true,
            fileName: true,
            thumbUrl: true,
            largeUrl: true,
            ogUrl: true,
            width: true,
            height: true,
            capturedAt: true,
            driveModifiedAt: true,
            sortOrder: true,
          },
        }),
      ]);

      const dayName = day.displayNameOverride || day.driveName;
      const sessionName = session.displayNameOverride || session.driveName;
      const coversMap = await resolveCategoryCoversMap([session]);
      const cover = coversMap.get(session.id);

      res.json({
        success: true,
        data: {
          event,
          day: { id: day.id, slug: day.slug, name: dayName },
          category: {
            id: session.id,
            slug: session.slug,
            name: sessionName,
            coverOgUrl: cover?.ogUrl ?? null,
            coverThumbUrl: cover?.thumbUrl ?? null,
          },
          items: items.map((item, idx) => ({
            driveFileId: item.driveFileId,
            fileName: item.fileName,
            thumbUrl: item.thumbUrl,
            largeUrl: item.largeUrl,
            ogUrl: item.ogUrl,
            width: item.width,
            height: item.height,
            capturedAt: item.capturedAt,
            driveModifiedAt: item.driveModifiedAt,
            altText: buildMediaAltText(sessionName, dayName, event.title, skip + idx + 1),
          })),
        },
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
          hasMore: skip + items.length < total,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/gallery/media/:driveFileId
galleryEventsRouter.get('/media/:driveFileId', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { driveFileId } = req.params;
    const media = await prisma.galleryMedia.findFirst({
      where: {
        driveFileId,
        isDeletedInDrive: false,
        isHiddenByAdmin: false,
        isDuplicate: false,
        event: { isActive: true },
        category: {
          isDeletedInDrive: false,
          isHiddenByAdmin: false,
          parent: { isDeletedInDrive: false, isHiddenByAdmin: false },
        },
      },
      include: {
        event: { select: { id: true, slug: true, title: true } },
        category: {
          select: {
            id: true,
            slug: true,
            driveName: true,
            displayNameOverride: true,
            parent: {
              select: { id: true, slug: true, driveName: true, displayNameOverride: true },
            },
          },
        },
      },
    });

    if (!media || !media.category.parent) {
      res.status(404).json({ success: false, message: 'Photo not found.' });
      return;
    }

    const siblings = await prisma.galleryMedia.findMany({
      where: {
        categoryId: media.categoryId,
        isDeletedInDrive: false,
        isHiddenByAdmin: false,
        isDuplicate: false,
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: { driveFileId: true },
    });

    const idx = siblings.findIndex((s) => s.driveFileId === media.driveFileId);
    const prevDriveFileId = idx > 0 ? siblings[idx - 1].driveFileId : null;
    const nextDriveFileId = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1].driveFileId : null;
    const dayName = media.category.parent.displayNameOverride || media.category.parent.driveName;
    const sessionName = media.category.displayNameOverride || media.category.driveName;

    res.json({
      success: true,
      data: {
        driveFileId: media.driveFileId,
        fileName: media.fileName,
        thumbUrl: media.thumbUrl,
        largeUrl: media.largeUrl,
        ogUrl: media.ogUrl,
        width: media.width,
        height: media.height,
        capturedAt: media.capturedAt,
        driveModifiedAt: media.driveModifiedAt,
        altText: buildMediaAltText(sessionName, dayName, media.event.title, idx >= 0 ? idx + 1 : undefined),
        index: idx >= 0 ? idx : 0,
        total: siblings.length,
        prevDriveFileId,
        nextDriveFileId,
        event: media.event,
        day: { slug: media.category.parent.slug, name: dayName },
        category: { slug: media.category.slug, name: sessionName },
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/gallery/media/:driveFileId/download
galleryEventsRouter.get('/media/:driveFileId/download', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkDownloadRateLimit(clientIp)) {
      res.status(429).json({ success: false, message: 'Too many download requests. Please try again shortly.' });
      return;
    }

    const { driveFileId } = req.params;
    const media = await prisma.galleryMedia.findFirst({
      where: {
        driveFileId,
        isDeletedInDrive: false,
        isHiddenByAdmin: false,
        isDuplicate: false,
        event: { isActive: true },
        category: {
          isDeletedInDrive: false,
          isHiddenByAdmin: false,
          parent: { isDeletedInDrive: false, isHiddenByAdmin: false },
        },
      },
      include: {
        event: { select: { slug: true } },
      },
    });

    if (!media) {
      res.status(404).json({ success: false, message: 'Photo not found.' });
      return;
    }

    const baseName = media.fileName.replace(/\.[^/.]+$/, '');
    const downloadName = sanitizeDownloadFilename(`${baseName}.webp`, `jalsa-${media.driveFileId}.webp`);
    const objectKey = `gallery/${media.event.slug}/${media.driveFileId}_w1600.webp`;
    const presigned = presignR2GetObject({
      objectKey,
      downloadFilename: downloadName,
      expiresInSeconds: 300,
    });

    if (presigned) {
      res.redirect(302, presigned);
      return;
    }

    // Fallback if R2 signing credentials aren't configured in local dev
    res.redirect(302, media.largeUrl);
  } catch (err) {
    next(err);
  }
});

// ------------------------------------------------------------------
// ADMIN ENDPOINTS (super_administrator, editor_in_chief, media_editor)
// ------------------------------------------------------------------

const createEventSchema = z.object({
  title: z.string().min(2).max(150),
  slug: z.string().min(2).max(100).optional(),
  subtitle: z.string().max(255).optional().nullable(),
  driveFolderId: z.string().min(10).max(128),
  editionId: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  approvalRequired: z.boolean().optional(),
  excludedFolderNames: z.array(z.string()).optional(),
});

// GET /api/v1/gallery/admin/events
galleryEventsRouter.get(
  '/admin/events',
  authenticate,
  requireRole(...ADMIN_ROLES),
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const events = await prisma.galleryEvent.findMany({
        orderBy: [{ createdAt: 'desc' }],
        include: {
          edition: { select: { id: true, year: true, editionNumber: true } },
          syncLock: true,
          syncLogs: { orderBy: { startedAt: 'desc' }, take: 1 },
        },
      });
      res.json({ success: true, data: events });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/gallery/admin/events
galleryEventsRouter.post(
  '/admin/events',
  authenticate,
  requireRole(...ADMIN_ROLES),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = createEventSchema.parse(req.body);
      const slug = sanitizeGallerySlug(parsed.slug || parsed.title);
      const event = await prisma.galleryEvent.create({
        data: {
          title: parsed.title,
          slug,
          subtitle: parsed.subtitle ?? null,
          driveFolderId: parsed.driveFolderId.trim(),
          editionId: parsed.editionId || null,
          isActive: parsed.isActive ?? true,
          approvalRequired: parsed.approvalRequired ?? false,
          excludedFolderNames: parsed.excludedFolderNames ?? [],
        },
      });
      res.status(201).json({ success: true, data: event });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/gallery/admin/events/:eventId
galleryEventsRouter.patch(
  '/admin/events/:eventId',
  authenticate,
  requireRole(...ADMIN_ROLES),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const schema = z.object({
        title: z.string().min(2).max(150).optional(),
        subtitle: z.string().max(255).nullable().optional(),
        heroDriveFileId: z.string().max(128).nullable().optional(),
        driveFolderId: z.string().min(10).max(128).optional(),
        isActive: z.boolean().optional(),
        approvalRequired: z.boolean().optional(),
        excludedFolderNames: z.array(z.string()).nullable().optional(),
        dayOrderMap: z.record(z.number().int()).nullable().optional(),
      });
      const parsed = schema.parse(req.body);
      const updateData: any = {};
      if (parsed.title !== undefined) updateData.title = parsed.title;
      if (parsed.subtitle !== undefined) updateData.subtitle = parsed.subtitle;
      if (parsed.heroDriveFileId !== undefined) updateData.heroDriveFileId = parsed.heroDriveFileId;
      if (parsed.driveFolderId !== undefined) updateData.driveFolderId = parsed.driveFolderId.trim();
      if (parsed.isActive !== undefined) updateData.isActive = parsed.isActive;
      if (parsed.approvalRequired !== undefined) updateData.approvalRequired = parsed.approvalRequired;
      if (parsed.excludedFolderNames !== undefined) updateData.excludedFolderNames = parsed.excludedFolderNames ?? [];
      if (parsed.dayOrderMap !== undefined) updateData.dayOrderMap = parsed.dayOrderMap ?? {};

      const updated = await prisma.galleryEvent.update({
        where: { id: req.params.eventId },
        data: updateData,
      });
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/gallery/admin/:eventSlug/sync
galleryEventsRouter.post(
  '/admin/:eventSlug/sync',
  authenticate,
  requireRole(...ADMIN_ROLES),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { eventSlug } = req.params;
      const allowMassDelete = Boolean(req.body?.allowMassDelete);

      const event = await prisma.galleryEvent.findUnique({ where: { slug: eventSlug } });
      if (!event) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      const lastTrigger = syncTriggerHits.get(event.id) || 0;
      if (Date.now() - lastTrigger < 60_000) {
        res.status(429).json({
          success: false,
          message: 'Please wait at least 60 seconds between manual sync triggers.',
        });
        return;
      }

      const activeLock = await prisma.gallerySyncLock.findUnique({ where: { eventId: event.id } });
      if (activeLock && activeLock.expiresAt > new Date()) {
        res.status(409).json({
          success: false,
          message: 'A sync is already running for this event.',
          data: activeLock,
        });
        return;
      }

      const pat = process.env.GITHUB_ACTIONS_DISPATCH_TOKEN;
      const repo = process.env.GITHUB_REPO;
      const workflowFile = process.env.GITHUB_GALLERY_WORKFLOW_FILE || 'gallery-sync.yml';
      const ref = process.env.GITHUB_GALLERY_REF || 'main';

      if (!pat || !repo) {
        res.status(503).json({
          success: false,
          message:
            'GitHub Actions dispatch is not configured yet (set GITHUB_ACTIONS_DISPATCH_TOKEN and GITHUB_REPO). You can still run `npm run gallery:sync` locally.',
        });
        return;
      }

      const ghRes = await fetch(
        `https://api.github.com/repos/${repo}/actions/workflows/${workflowFile}/dispatches`,
        {
          method: 'POST',
          headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Bearer ${pat}`,
            'Content-Type': 'application/json',
            'X-GitHub-Api-Version': '2022-11-28',
          },
          body: JSON.stringify({
            ref,
            inputs: {
              event_slug: event.slug,
              allow_mass_delete: String(allowMassDelete),
            },
          }),
        }
      );

      if (!ghRes.ok) {
        const errText = await ghRes.text().catch(() => '');
        res.status(502).json({
          success: false,
          message: `Failed to dispatch GitHub Actions sync workflow (${ghRes.status}): ${errText}`,
        });
        return;
      }

      syncTriggerHits.set(event.id, Date.now());
      res.status(202).json({
        success: true,
        message: 'Sync job dispatched to GitHub Actions. Progress will appear in Sync Logs shortly.',
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/gallery/admin/:eventSlug/sync-status
galleryEventsRouter.get(
  '/admin/:eventSlug/sync-status',
  authenticate,
  requireRole(...ADMIN_ROLES),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const event = await prisma.galleryEvent.findUnique({ where: { slug: req.params.eventSlug } });
      if (!event) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      const [lock, logs, visible, hidden, duplicates, deleted, pendingApproval] = await Promise.all([
        prisma.gallerySyncLock.findUnique({ where: { eventId: event.id } }),
        prisma.gallerySyncLog.findMany({
          where: { eventId: event.id },
          orderBy: { startedAt: 'desc' },
          take: 20,
        }),
        prisma.galleryMedia.count({
          where: { eventId: event.id, isDeletedInDrive: false, isHiddenByAdmin: false, isDuplicate: false },
        }),
        prisma.galleryMedia.count({
          where: { eventId: event.id, isDeletedInDrive: false, isHiddenByAdmin: true },
        }),
        prisma.galleryMedia.count({
          where: { eventId: event.id, isDeletedInDrive: false, isDuplicate: true },
        }),
        prisma.galleryMedia.count({
          where: { eventId: event.id, isDeletedInDrive: true },
        }),
        prisma.galleryCategory.count({
          where: { eventId: event.id, isDeletedInDrive: false, isHiddenByAdmin: true },
        }),
      ]);

      res.json({
        success: true,
        data: {
          event,
          lock: lock && lock.expiresAt > new Date() ? lock : null,
          logs,
          counts: { visible, hidden, duplicates, deleted, pendingApproval },
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/gallery/admin/:eventSlug/categories
galleryEventsRouter.get(
  '/admin/:eventSlug/categories',
  authenticate,
  requireRole(...ADMIN_ROLES),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const event = await prisma.galleryEvent.findUnique({ where: { slug: req.params.eventSlug } });
      if (!event) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      const days = await prisma.galleryCategory.findMany({
        where: { eventId: event.id, level: 'DAY' },
        orderBy: [{ sortOrder: 'asc' }, { driveName: 'asc' }],
        include: {
          children: {
            where: { level: 'SESSION' },
            orderBy: [{ sortOrder: 'asc' }, { driveName: 'asc' }],
          },
        },
      });

      const allIds = days.flatMap((d) => [d.customCoverFileId, d.autoCoverFileId, ...d.children.flatMap((s) => [s.customCoverFileId, s.autoCoverFileId])]).filter((v): v is string => Boolean(v));
      const coverMedia = allIds.length
        ? await prisma.galleryMedia.findMany({
            where: { driveFileId: { in: Array.from(new Set(allIds)) } },
            select: { driveFileId: true, thumbUrl: true },
          })
        : [];
      const coverMap = new Map(coverMedia.map((m) => [m.driveFileId, m.thumbUrl]));

      res.json({
        success: true,
        data: days.map((d) => ({
          ...d,
          coverThumbUrl: (d.customCoverFileId && coverMap.get(d.customCoverFileId)) || (d.autoCoverFileId && coverMap.get(d.autoCoverFileId)) || null,
          children: d.children.map((s) => ({
            ...s,
            coverThumbUrl: (s.customCoverFileId && coverMap.get(s.customCoverFileId)) || (s.autoCoverFileId && coverMap.get(s.autoCoverFileId)) || null,
          })),
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/gallery/admin/:eventSlug/categories/:categoryId/media
galleryEventsRouter.get(
  '/admin/:eventSlug/categories/:categoryId/media',
  authenticate,
  requireRole(...ADMIN_ROLES),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const items = await prisma.galleryMedia.findMany({
        where: { categoryId: req.params.categoryId },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      });
      res.json({ success: true, data: serializeBigInt(items) });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/gallery/admin/categories/:categoryId
galleryEventsRouter.patch(
  '/admin/categories/:categoryId',
  authenticate,
  requireRole(...ADMIN_ROLES),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const schema = z.object({
        customCoverFileId: z.string().max(128).nullable().optional(),
        displayNameOverride: z.string().max(150).nullable().optional(),
        sortOrder: z.number().int().min(0).max(9999).optional(),
        isHiddenByAdmin: z.boolean().optional(),
      });
      const parsed = schema.parse(req.body);
      const data: any = {};
      if (parsed.customCoverFileId !== undefined) data.customCoverFileId = parsed.customCoverFileId || null;
      if (parsed.displayNameOverride !== undefined) data.displayNameOverride = parsed.displayNameOverride?.trim() || null;
      if (parsed.sortOrder !== undefined) {
        data.sortOrder = parsed.sortOrder;
        data.sortOrderLocked = true;
      }
      if (parsed.isHiddenByAdmin !== undefined) data.isHiddenByAdmin = parsed.isHiddenByAdmin;

      const updated = await prisma.galleryCategory.update({
        where: { id: req.params.categoryId },
        data,
      });

      if (updated.level === 'SESSION') {
        await recomputeCategoryStats([updated.id]);
      }

      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/gallery/admin/media/:driveFileId
galleryEventsRouter.patch(
  '/admin/media/:driveFileId',
  authenticate,
  requireRole(...ADMIN_ROLES),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const schema = z.object({ isHiddenByAdmin: z.boolean() });
      const parsed = schema.parse(req.body);

      const updated = await prisma.galleryMedia.update({
        where: { driveFileId: req.params.driveFileId },
        data: { isHiddenByAdmin: parsed.isHiddenByAdmin },
      });

      await recomputeCategoryStats([updated.categoryId]);
      res.json({ success: true, data: serializeBigInt(updated) });
    } catch (err) {
      next(err);
    }
  }
);

// ------------------------------------------------------------------
// INTERNAL SYNC WORKER ENDPOINTS (X-Gallery-Sync-Token)
// ------------------------------------------------------------------

// GET /api/v1/gallery/internal/:eventSlug/state
galleryEventsRouter.get(
  '/internal/:eventSlug/state',
  requireSyncToken,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const event = await prisma.galleryEvent.findUnique({
        where: { slug: req.params.eventSlug },
      });
      if (!event) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      const [categories, media] = await Promise.all([
        prisma.galleryCategory.findMany({
          where: { eventId: event.id },
          select: {
            id: true,
            parentId: true,
            parentKey: true,
            level: true,
            slug: true,
            driveName: true,
            driveFolderId: true,
            sortOrder: true,
            sortOrderLocked: true,
            isDeletedInDrive: true,
            isHiddenByAdmin: true,
          },
        }),
        prisma.galleryMedia.findMany({
          where: { eventId: event.id },
          select: {
            driveFileId: true,
            categoryId: true,
            md5Checksum: true,
            driveModifiedAt: true,
            thumbUrl: true,
            largeUrl: true,
            ogUrl: true,
            isDeletedInDrive: true,
            isDuplicate: true,
            width: true,
            height: true,
          },
        }),
      ]);

      res.json({
        success: true,
        data: {
          event,
          categories,
          media,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/gallery/internal/:eventSlug/sync/lock
galleryEventsRouter.post(
  '/internal/:eventSlug/sync/lock',
  requireSyncToken,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const schema = z.object({
        runId: z.string().min(6).max(64),
        triggeredBy: z.enum(['CRON', 'ADMIN', 'CLI']).optional(),
        ttlSeconds: z.number().int().min(60).max(1800).optional(),
      });
      const parsed = schema.parse(req.body);

      const event = await prisma.galleryEvent.findUnique({ where: { slug: req.params.eventSlug } });
      if (!event) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      const now = new Date();
      const expiresAt = new Date(now.getTime() + (parsed.ttlSeconds ?? 600) * 1000);

      const acquired = await prisma.$transaction(async (tx) => {
        const existing = await tx.gallerySyncLock.findUnique({ where: { eventId: event.id } });
        if (existing && existing.expiresAt > now && existing.runId !== parsed.runId) {
          return { ok: false as const, lock: existing };
        }
        const lock = await tx.gallerySyncLock.upsert({
          where: { eventId: event.id },
          create: {
            eventId: event.id,
            runId: parsed.runId,
            lockedAt: now,
            heartbeatAt: now,
            expiresAt,
          },
          update: {
            runId: parsed.runId,
            lockedAt: now,
            heartbeatAt: now,
            expiresAt,
          },
        });
        const log = await tx.gallerySyncLog.create({
          data: {
            eventId: event.id,
            runId: parsed.runId,
            triggeredBy: parsed.triggeredBy ?? 'CRON',
            status: 'RUNNING',
            heartbeatAt: now,
            startedAt: now,
          },
        });
        return { ok: true as const, lock, log };
      });

      if (!acquired.ok) {
        res.status(409).json({
          success: false,
          message: 'Another sync job currently holds the lock.',
          data: acquired.lock,
        });
        return;
      }

      res.status(201).json({ success: true, data: acquired });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/gallery/internal/:eventSlug/sync/heartbeat
galleryEventsRouter.post(
  '/internal/:eventSlug/sync/heartbeat',
  requireSyncToken,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const schema = z.object({
        runId: z.string(),
        ttlSeconds: z.number().int().min(60).max(1800).optional(),
        foldersScanned: z.number().int().min(0).optional(),
        filesSynced: z.number().int().min(0).optional(),
        filesSkippedUnchanged: z.number().int().min(0).optional(),
        unsupportedSkipped: z.number().int().min(0).optional(),
        failedCount: z.number().int().min(0).optional(),
      });
      const parsed = schema.parse(req.body);
      const event = await prisma.galleryEvent.findUnique({ where: { slug: req.params.eventSlug } });
      if (!event) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      const now = new Date();
      const expiresAt = new Date(now.getTime() + (parsed.ttlSeconds ?? 600) * 1000);

      await prisma.gallerySyncLock.updateMany({
        where: { eventId: event.id, runId: parsed.runId },
        data: { heartbeatAt: now, expiresAt },
      });

      await prisma.gallerySyncLog.updateMany({
        where: { eventId: event.id, runId: parsed.runId },
        data: {
          heartbeatAt: now,
          ...(parsed.foldersScanned !== undefined ? { foldersScanned: parsed.foldersScanned } : {}),
          ...(parsed.filesSynced !== undefined ? { filesSynced: parsed.filesSynced } : {}),
          ...(parsed.filesSkippedUnchanged !== undefined ? { filesSkippedUnchanged: parsed.filesSkippedUnchanged } : {}),
          ...(parsed.unsupportedSkipped !== undefined ? { unsupportedSkipped: parsed.unsupportedSkipped } : {}),
          ...(parsed.failedCount !== undefined ? { failedCount: parsed.failedCount } : {}),
        },
      });

      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/gallery/internal/:eventSlug/sync/ingest
galleryEventsRouter.post(
  '/internal/:eventSlug/sync/ingest',
  requireSyncToken,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const schema = z.object({
        runId: z.string(),
        categories: z
          .array(
            z.object({
              driveFolderId: z.string().min(1).max(128),
              parentDriveFolderId: z.string().max(128).nullable().optional(),
              level: z.enum(['DAY', 'SESSION']),
              driveName: z.string().min(1).max(150),
              sortOrderHint: z.number().int().optional(),
            })
          )
          .max(100)
          .optional(),
        media: z
          .array(
            z.object({
              driveFileId: z.string().min(1).max(128),
              categoryDriveFolderId: z.string().min(1).max(128),
              fileName: z.string().min(1).max(255),
              mimeType: z.string().min(1).max(100),
              md5Checksum: z.string().max(64).nullable().optional(),
              width: z.number().int().min(1),
              height: z.number().int().min(1),
              fileSize: z.union([z.number(), z.string()]).nullable().optional(),
              thumbUrl: z.string().url().max(500),
              largeUrl: z.string().url().max(500),
              ogUrl: z.string().url().max(500),
              capturedAt: z.string().datetime().nullable().optional(),
              driveCreatedAt: z.string().datetime().nullable().optional(),
              driveModifiedAt: z.string().datetime().nullable().optional(),
            })
          )
          .max(100)
          .optional(),
      });
      const parsed = schema.parse(req.body);

      const event = await prisma.galleryEvent.findUnique({ where: { slug: req.params.eventSlug } });
      if (!event) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      const lock = await prisma.gallerySyncLock.findUnique({ where: { eventId: event.id } });
      if (!lock || lock.runId !== parsed.runId) {
        res.status(409).json({ success: false, message: 'Sync lock not held by this runId.' });
        return;
      }

      const dayOrderMap = (event.dayOrderMap as Record<string, number> | null) ?? null;
      const now = new Date();
      const catIdByDriveId = new Map<string, string>();
      const touchedCategoryIds = new Set<string>();

      const existingCats = await prisma.galleryCategory.findMany({
        where: { eventId: event.id },
        select: { id: true, driveFolderId: true, parentKey: true, slug: true, sortOrderLocked: true },
      });
      existingCats.forEach((c) => catIdByDriveId.set(c.driveFolderId, c.id));

      const findUniqueSlug = async (parentKey: string, base: string): Promise<string> => {
        const clean = sanitizeGallerySlug(base);
        let candidate = clean;
        let suffix = 2;
        while (
          await prisma.galleryCategory.findFirst({
            where: { eventId: event.id, parentKey, slug: candidate },
            select: { id: true },
          })
        ) {
          candidate = `${clean}-${suffix++}`;
        }
        return candidate;
      };

      // Upsert DAY folders first, then SESSION folders
      const orderedCats = [...(parsed.categories || [])].sort((a, b) =>
        a.level === b.level ? 0 : a.level === 'DAY' ? -1 : 1
      );

      for (const cat of orderedCats) {
        const parentId =
          cat.level === 'SESSION' && cat.parentDriveFolderId
            ? catIdByDriveId.get(cat.parentDriveFolderId) ?? null
            : null;
        if (cat.level === 'SESSION' && !parentId) {
          continue;
        }
        const parentKey = parentId ?? 'ROOT';
        const existing = await prisma.galleryCategory.findUnique({
          where: { driveFolderId: cat.driveFolderId },
        });

        if (existing) {
          const updateData: any = {
            driveName: cat.driveName,
            parentId,
            parentKey,
            isDeletedInDrive: false,
            lastSyncedAt: now,
          };
          if (!existing.sortOrderLocked && cat.level === 'DAY') {
            updateData.sortOrder = cat.sortOrderHint ?? resolveDaySortOrder(cat.driveName, dayOrderMap);
          } else if (!existing.sortOrderLocked && cat.sortOrderHint !== undefined) {
            updateData.sortOrder = cat.sortOrderHint;
          }
          const updated = await prisma.galleryCategory.update({
            where: { id: existing.id },
            data: updateData,
          });
          catIdByDriveId.set(updated.driveFolderId, updated.id);
          touchedCategoryIds.add(updated.id);
        } else {
          const slug = await findUniqueSlug(parentKey, cat.driveName);
          const sortOrder =
            cat.sortOrderHint ??
            (cat.level === 'DAY' ? resolveDaySortOrder(cat.driveName, dayOrderMap) : 0);
          const created = await prisma.galleryCategory.create({
            data: {
              eventId: event.id,
              parentId,
              parentKey,
              level: cat.level,
              slug,
              driveName: cat.driveName,
              driveFolderId: cat.driveFolderId,
              sortOrder,
              isHiddenByAdmin: event.approvalRequired,
              lastSyncedAt: now,
            },
          });
          catIdByDriveId.set(created.driveFolderId, created.id);
          touchedCategoryIds.add(created.id);
        }
      }

      // Upsert media items (handling moved files cleanly)
      for (const m of parsed.media || []) {
        const categoryId = catIdByDriveId.get(m.categoryDriveFolderId);
        if (!categoryId) continue;

        const existing = await prisma.galleryMedia.findUnique({
          where: { driveFileId: m.driveFileId },
          select: { id: true, categoryId: true },
        });
        if (existing && existing.categoryId !== categoryId) {
          touchedCategoryIds.add(existing.categoryId);
        }

        await prisma.galleryMedia.upsert({
          where: { driveFileId: m.driveFileId },
          create: {
            eventId: event.id,
            categoryId,
            driveFileId: m.driveFileId,
            fileName: m.fileName,
            mimeType: m.mimeType,
            md5Checksum: m.md5Checksum ?? null,
            width: m.width,
            height: m.height,
            fileSize: m.fileSize != null ? BigInt(m.fileSize) : null,
            thumbUrl: m.thumbUrl,
            largeUrl: m.largeUrl,
            ogUrl: m.ogUrl,
            capturedAt: m.capturedAt ? new Date(m.capturedAt) : null,
            driveCreatedAt: m.driveCreatedAt ? new Date(m.driveCreatedAt) : null,
            driveModifiedAt: m.driveModifiedAt ? new Date(m.driveModifiedAt) : null,
            isDeletedInDrive: false,
            r2PurgeAfter: null,
          },
          update: {
            categoryId,
            fileName: m.fileName,
            mimeType: m.mimeType,
            md5Checksum: m.md5Checksum ?? null,
            width: m.width,
            height: m.height,
            fileSize: m.fileSize != null ? BigInt(m.fileSize) : null,
            thumbUrl: m.thumbUrl,
            largeUrl: m.largeUrl,
            ogUrl: m.ogUrl,
            ...(m.capturedAt !== undefined ? { capturedAt: m.capturedAt ? new Date(m.capturedAt) : null } : {}),
            driveCreatedAt: m.driveCreatedAt ? new Date(m.driveCreatedAt) : null,
            driveModifiedAt: m.driveModifiedAt ? new Date(m.driveModifiedAt) : null,
            isDeletedInDrive: false,
            r2PurgeAfter: null,
          },
        });
        touchedCategoryIds.add(categoryId);
      }

      res.json({
        success: true,
        data: {
          categoriesProcessed: orderedCats.length,
          mediaProcessed: parsed.media?.length ?? 0,
          touchedCategoryIds: Array.from(touchedCategoryIds),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/gallery/internal/:eventSlug/sync/finalize
galleryEventsRouter.post(
  '/internal/:eventSlug/sync/finalize',
  requireSyncToken,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const schema = z.object({
        runId: z.string(),
        status: z.enum(['SUCCESS', 'PARTIAL', 'FAILED']),
        seenFolderIds: z.array(z.string()).optional(),
        seenFileIds: z.array(z.string()).optional(),
        erroredFolderIds: z.array(z.string()).optional(),
        allowMassDelete: z.boolean().optional(),
        foldersScanned: z.number().int().min(0).optional(),
        filesSynced: z.number().int().min(0).optional(),
        filesSkippedUnchanged: z.number().int().min(0).optional(),
        unsupportedSkipped: z.number().int().min(0).optional(),
        failedCount: z.number().int().min(0).optional(),
        errorSummary: z.string().nullable().optional(),
        details: z.any().optional(),
      });
      const parsed = schema.parse(req.body);

      const event = await prisma.galleryEvent.findUnique({ where: { slug: req.params.eventSlug } });
      if (!event) {
        res.status(404).json({ success: false, message: 'Event not found.' });
        return;
      }

      let finalStatus = parsed.status;
      let circuitBreakerTripped = false;
      let duplicatesSkipped = 0;
      let promotedCount = 0;
      let deletedFilesCount = 0;
      const now = new Date();

      if (parsed.status !== 'FAILED' && Array.isArray(parsed.seenFileIds)) {
        const erroredSet = new Set(parsed.erroredFolderIds || []);
        const activeMedia = await prisma.galleryMedia.findMany({
          where: { eventId: event.id, isDeletedInDrive: false },
          select: {
            id: true,
            driveFileId: true,
            categoryId: true,
            category: { select: { driveFolderId: true, parent: { select: { driveFolderId: true } } } },
          },
        });

        const seenFileSet = new Set(parsed.seenFileIds);
        const candidatesToDelete = activeMedia.filter((m) => {
          if (seenFileSet.has(m.driveFileId)) return false;
          // Never delete files inside a folder whose Drive listing failed
          if (erroredSet.has(m.category.driveFolderId)) return false;
          if (m.category.parent && erroredSet.has(m.category.parent.driveFolderId)) return false;
          return true;
        });

        const thresholdExceeded =
          activeMedia.length > 0 &&
          candidatesToDelete.length >= 10 &&
          candidatesToDelete.length / activeMedia.length > 0.2;

        if (thresholdExceeded && !parsed.allowMassDelete) {
          circuitBreakerTripped = true;
          finalStatus = 'PARTIAL';
        } else if (candidatesToDelete.length > 0) {
          const purgeDate = new Date(now.getTime() + 30 * 24 * 3600 * 1000);
          await prisma.galleryMedia.updateMany({
            where: { id: { in: candidatesToDelete.map((c) => c.id) } },
            data: { isDeletedInDrive: true, r2PurgeAfter: purgeDate },
          });
          deletedFilesCount = candidatesToDelete.length;
        }

        // Soft-delete vanished folders (only when circuit breaker didn't trip and no errored parent)
        if (!circuitBreakerTripped && Array.isArray(parsed.seenFolderIds) && erroredSet.size === 0) {
          const seenFolderSet = new Set(parsed.seenFolderIds);
          const allCats = await prisma.galleryCategory.findMany({
            where: { eventId: event.id, isDeletedInDrive: false },
            select: { id: true, driveFolderId: true },
          });
          const vanishedCatIds = allCats
            .filter((c) => !seenFolderSet.has(c.driveFolderId))
            .map((c) => c.id);
          if (vanishedCatIds.length > 0) {
            await prisma.galleryCategory.updateMany({
              where: { id: { in: vanishedCatIds } },
              data: { isDeletedInDrive: true },
            });
          }
        }

        // Reconcile MD5 dedup (with orphan promotion), natural EXIF ordering & category counts
        const sessionCategories = await prisma.galleryCategory.findMany({
          where: { eventId: event.id, level: 'SESSION' },
          select: { id: true },
        });
        const rec = await reconcileCategoryMedia(sessionCategories.map((c) => c.id));
        duplicatesSkipped = rec.duplicatesMarked;
        promotedCount = rec.promotedCount;
      }

      const errorSummary = circuitBreakerTripped
        ? `Mass-deletion circuit breaker tripped (prevented hiding >20% of files). Re-run with allow_mass_delete=true after confirming Drive folder state. ${parsed.errorSummary || ''}`.trim()
        : parsed.errorSummary ?? null;

      await prisma.gallerySyncLog.updateMany({
        where: { eventId: event.id, runId: parsed.runId },
        data: {
          status: finalStatus,
          foldersScanned: parsed.foldersScanned ?? 0,
          filesSynced: parsed.filesSynced ?? 0,
          filesSkippedUnchanged: parsed.filesSkippedUnchanged ?? 0,
          duplicatesSkipped,
          unsupportedSkipped: parsed.unsupportedSkipped ?? 0,
          failedCount: parsed.failedCount ?? 0,
          errorSummary,
          details: {
            ...(parsed.details && typeof parsed.details === 'object' ? parsed.details : {}),
            promotedDuplicates: promotedCount,
            deletedFilesCount,
            circuitBreakerTripped,
          },
          heartbeatAt: now,
          finishedAt: now,
        },
      });

      await prisma.gallerySyncLock.deleteMany({
        where: { eventId: event.id, runId: parsed.runId },
      });

      res.json({
        success: true,
        data: {
          status: finalStatus,
          circuitBreakerTripped,
          duplicatesSkipped,
          promotedCount,
          deletedFilesCount,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/gallery/internal/purge-queue
galleryEventsRouter.get(
  '/internal/purge-queue',
  requireSyncToken,
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const expired = await prisma.galleryMedia.findMany({
        where: {
          isDeletedInDrive: true,
          r2PurgeAfter: { lte: new Date() },
        },
        take: 200,
        select: {
          id: true,
          thumbUrl: true,
          largeUrl: true,
          ogUrl: true,
        },
      });

      const extractKey = (rawUrl: string): string | null => {
        try {
          const pathname = new URL(rawUrl).pathname.replace(/^\/+/, '');
          return pathname.startsWith('gallery/') ? pathname : null;
        } catch {
          return null;
        }
      };

      const candidateUrls = Array.from(
        new Set(expired.flatMap((i) => [i.thumbUrl, i.largeUrl, i.ogUrl]))
      );
      const stillReferenced = candidateUrls.length
        ? await prisma.galleryMedia.findMany({
            where: {
              isDeletedInDrive: false,
              OR: [
                { thumbUrl: { in: candidateUrls } },
                { largeUrl: { in: candidateUrls } },
                { ogUrl: { in: candidateUrls } },
              ],
            },
            select: { thumbUrl: true, largeUrl: true, ogUrl: true },
          })
        : [];
      const protectedUrls = new Set(
        stillReferenced.flatMap((r) => [r.thumbUrl, r.largeUrl, r.ogUrl])
      );

      res.json({
        success: true,
        data: expired.map((item) => ({
          id: item.id,
          keys: [item.thumbUrl, item.largeUrl, item.ogUrl]
            .filter((u) => !protectedUrls.has(u))
            .map(extractKey)
            .filter((k): k is string => Boolean(k)),
        })),
      });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/gallery/internal/purge-ack
galleryEventsRouter.post(
  '/internal/purge-ack',
  requireSyncToken,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const schema = z.object({ ids: z.array(z.string()).max(200) });
      const parsed = schema.parse(req.body);
      if (parsed.ids.length > 0) {
        await prisma.galleryMedia.updateMany({
          where: { id: { in: parsed.ids } },
          data: { r2PurgeAfter: null },
        });
      }
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  }
);
