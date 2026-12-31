import crypto from 'crypto';
import { prisma } from './prisma';

export const DEFAULT_DAY_ORDER_MAP: Record<string, number> = {
  thursday: 1,
  friday: 2,
  saturday: 3,
  sunday: 4,
  monday: 5,
  tuesday: 6,
  wednesday: 7,
};

/**
 * Strip apostrophes before hyphenating so "Juma'at" -> "jumaat" and "Nau-e-Muba'in" -> "nau-e-mubain".
 */
export function sanitizeGallerySlug(raw: string): string {
  const cleaned = raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’‘`]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110);
  return cleaned || 'album';
}

export function resolveDaySortOrder(
  driveName: string,
  dayOrderMap?: Record<string, number> | null
): number {
  const key = driveName.trim().toLowerCase();
  if (dayOrderMap && typeof dayOrderMap[key] === 'number') {
    return dayOrderMap[key];
  }
  if (typeof DEFAULT_DAY_ORDER_MAP[key] === 'number') {
    return DEFAULT_DAY_ORDER_MAP[key];
  }
  // Check prefix match e.g. "Day 1 - Thursday" or "Thursday 17 Dec"
  for (const [dayName, order] of Object.entries(dayOrderMap || DEFAULT_DAY_ORDER_MAP)) {
    if (key.includes(dayName)) {
      return order;
    }
  }
  return 99;
}

const naturalCollator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

export function compareGalleryMediaOrder(
  a: { capturedAt: Date | null; fileName: string; driveModifiedAt: Date | null; driveFileId: string },
  b: { capturedAt: Date | null; fileName: string; driveModifiedAt: Date | null; driveFileId: string }
): number {
  if (a.capturedAt && b.capturedAt) {
    const diff = a.capturedAt.getTime() - b.capturedAt.getTime();
    if (diff !== 0) return diff;
  } else if (a.capturedAt && !b.capturedAt) {
    return -1;
  } else if (!a.capturedAt && b.capturedAt) {
    return 1;
  }

  const nameDiff = naturalCollator.compare(a.fileName, b.fileName);
  if (nameDiff !== 0) return nameDiff;

  const modA = a.driveModifiedAt?.getTime() ?? 0;
  const modB = b.driveModifiedAt?.getTime() ?? 0;
  if (modA !== modB) return modA - modB;

  return a.driveFileId.localeCompare(b.driveFileId);
}

/**
 * Constant-time token comparison for X-Gallery-Sync-Token header.
 */
export function verifySyncToken(provided: string | undefined | null): boolean {
  const expected = process.env.GALLERY_SYNC_TOKEN || '';
  if (!expected || !provided) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function buildMediaAltText(
  categoryName: string,
  dayName: string | null,
  eventTitle: string,
  indexOneBased?: number
): string {
  const parts = [categoryName];
  if (dayName) parts.push(dayName);
  parts.push(eventTitle);
  const base = parts.join(' — ');
  return indexOneBased ? `${base} (Photo ${indexOneBased})` : base;
}

/**
 * Recompute photoCount and autoCoverFileId for one or more session categories.
 * Never modifies customCoverFileId or isHiddenByAdmin.
 */
export async function recomputeCategoryStats(categoryIds: string[]): Promise<void> {
  const uniqueIds = Array.from(new Set(categoryIds.filter(Boolean)));
  if (uniqueIds.length === 0) return;

  for (const categoryId of uniqueIds) {
    const [visibleCount, firstVisible] = await Promise.all([
      prisma.galleryMedia.count({
        where: {
          categoryId,
          isDeletedInDrive: false,
          isHiddenByAdmin: false,
          isDuplicate: false,
        },
      }),
      prisma.galleryMedia.findFirst({
        where: {
          categoryId,
          isDeletedInDrive: false,
          isHiddenByAdmin: false,
          isDuplicate: false,
        },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        select: { driveFileId: true },
      }),
    ]);

    await prisma.galleryCategory.update({
      where: { id: categoryId },
      data: {
        photoCount: visibleCount,
        autoCoverFileId: firstVisible?.driveFileId ?? null,
      },
    });
  }

  // Also roll up counts on parent DAY categories
  const touched = await prisma.galleryCategory.findMany({
    where: { id: { in: uniqueIds } },
    select: { parentId: true, eventId: true },
  });
  const parentDayIds = Array.from(
    new Set(touched.map((c) => c.parentId).filter((v): v is string => Boolean(v)))
  );
  for (const dayId of parentDayIds) {
    const aggregate = await prisma.galleryCategory.aggregate({
      where: {
        parentId: dayId,
        level: 'SESSION',
        isDeletedInDrive: false,
        isHiddenByAdmin: false,
      },
      _sum: { photoCount: true },
    });
    const firstSessionWithCover = await prisma.galleryCategory.findFirst({
      where: {
        parentId: dayId,
        level: 'SESSION',
        isDeletedInDrive: false,
        isHiddenByAdmin: false,
        photoCount: { gt: 0 },
      },
      orderBy: [{ sortOrder: 'asc' }, { driveName: 'asc' }],
      select: { customCoverFileId: true, autoCoverFileId: true },
    });
    await prisma.galleryCategory.update({
      where: { id: dayId },
      data: {
        photoCount: aggregate._sum.photoCount ?? 0,
        autoCoverFileId:
          firstSessionWithCover?.customCoverFileId ??
          firstSessionWithCover?.autoCoverFileId ??
          null,
      },
    });
  }
}

/**
 * Re-run deterministic MD5 deduplication (with orphan promotion), natural chronological
 * sortOrder indexing, and photoCount/autoCoverFileId recomputation for specified categories.
 */
export async function reconcileCategoryMedia(categoryIds: string[]): Promise<{
  duplicatesMarked: number;
  promotedCount: number;
}> {
  const uniqueIds = Array.from(new Set(categoryIds.filter(Boolean)));
  let duplicatesMarked = 0;
  let promotedCount = 0;

  for (const categoryId of uniqueIds) {
    const activeFiles = await prisma.galleryMedia.findMany({
      where: {
        categoryId,
        isDeletedInDrive: false,
      },
      select: {
        id: true,
        driveFileId: true,
        fileName: true,
        md5Checksum: true,
        capturedAt: true,
        driveCreatedAt: true,
        driveModifiedAt: true,
        isDuplicate: true,
        duplicateOfFileId: true,
        sortOrder: true,
        thumbUrl: true,
        largeUrl: true,
        ogUrl: true,
      },
    });

    // Deterministic MD5 winner: oldest driveCreatedAt, then lexicographic driveFileId
    const md5Sorted = [...activeFiles].sort((a, b) => {
      const ca = a.driveCreatedAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const cb = b.driveCreatedAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
      if (ca !== cb) return ca - cb;
      return a.driveFileId.localeCompare(b.driveFileId);
    });

    const canonicalByMd5 = new Map<string, string>();
    const updates: Array<{
      id: string;
      isDuplicate: boolean;
      duplicateOfFileId: string | null;
      sortOrder: number;
    }> = [];

    const dedupState = new Map<string, { isDuplicate: boolean; duplicateOfFileId: string | null }>();
    for (const file of md5Sorted) {
      if (file.md5Checksum) {
        const existingPrimary = canonicalByMd5.get(file.md5Checksum);
        if (existingPrimary) {
          dedupState.set(file.id, { isDuplicate: true, duplicateOfFileId: existingPrimary });
          duplicatesMarked++;
        } else {
          canonicalByMd5.set(file.md5Checksum, file.driveFileId);
          if (file.isDuplicate) promotedCount++;
          dedupState.set(file.id, { isDuplicate: false, duplicateOfFileId: null });
        }
      } else {
        if (file.isDuplicate) promotedCount++;
        dedupState.set(file.id, { isDuplicate: false, duplicateOfFileId: null });
      }
    }

    // Natural chronological sort order inside category
    const displaySorted = [...activeFiles].sort(compareGalleryMediaOrder);
    displaySorted.forEach((file, idx) => {
      const d = dedupState.get(file.id)!;
      if (
        file.isDuplicate !== d.isDuplicate ||
        file.duplicateOfFileId !== d.duplicateOfFileId ||
        file.sortOrder !== idx
      ) {
        updates.push({
          id: file.id,
          isDuplicate: d.isDuplicate,
          duplicateOfFileId: d.duplicateOfFileId,
          sortOrder: idx,
        });
      }
    });

    // Apply updates in modest chunks to stay gentle on cPanel MySQL
    for (let i = 0; i < updates.length; i += 25) {
      const chunk = updates.slice(i, i + 25);
      await prisma.$transaction(
        chunk.map((u) =>
          prisma.galleryMedia.update({
            where: { id: u.id },
            data: {
              isDuplicate: u.isDuplicate,
              duplicateOfFileId: u.duplicateOfFileId,
              sortOrder: u.sortOrder,
            },
          })
        )
      );
    }
  }

  await recomputeCategoryStats(uniqueIds);
  return { duplicatesMarked, promotedCount };
}

/**
 * Resolve a resilient cover media row for a category, falling back if custom/auto cover is hidden or deleted.
 */
export async function resolveCategoryCoversMap(
  categories: Array<{
    id: string;
    customCoverFileId: string | null;
    autoCoverFileId: string | null;
    level: 'DAY' | 'SESSION';
  }>
): Promise<Map<string, { thumbUrl: string; ogUrl: string; driveFileId: string }>> {
  const candidateIds = Array.from(
    new Set(
      categories
        .flatMap((c) => [c.customCoverFileId, c.autoCoverFileId])
        .filter((v): v is string => Boolean(v))
    )
  );

  const visibleMedia =
    candidateIds.length > 0
      ? await prisma.galleryMedia.findMany({
          where: {
            driveFileId: { in: candidateIds },
            isDeletedInDrive: false,
            isHiddenByAdmin: false,
            isDuplicate: false,
            category: {
              isDeletedInDrive: false,
              isHiddenByAdmin: false,
              OR: [
                { parentId: null },
                { parent: { isDeletedInDrive: false, isHiddenByAdmin: false } },
              ],
            },
          },
          select: {
            driveFileId: true,
            thumbUrl: true,
            ogUrl: true,
          },
        })
      : [];

  const mediaById = new Map(visibleMedia.map((m) => [m.driveFileId, m]));
  const result = new Map<string, { thumbUrl: string; ogUrl: string; driveFileId: string }>();

  for (const cat of categories) {
    const custom = cat.customCoverFileId ? mediaById.get(cat.customCoverFileId) : undefined;
    if (custom) {
      result.set(cat.id, custom);
      continue;
    }
    const auto = cat.autoCoverFileId ? mediaById.get(cat.autoCoverFileId) : undefined;
    if (auto) {
      result.set(cat.id, auto);
      continue;
    }
    // Fallback query only when stored cover IDs were invalidated
    if (cat.level === 'SESSION') {
      const fallback = await prisma.galleryMedia.findFirst({
        where: {
          categoryId: cat.id,
          isDeletedInDrive: false,
          isHiddenByAdmin: false,
          isDuplicate: false,
        },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        select: { driveFileId: true, thumbUrl: true, ogUrl: true },
      });
      if (fallback) result.set(cat.id, fallback);
    }
  }

  return result;
}
