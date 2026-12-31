/**
 * Jalsa Salana Nigeria — Google Drive -> sharp -> Cloudflare R2 Sync Worker (PRD v2.1)
 *
 * Runs isolated inside GitHub Actions (ubuntu-latest, Node 20) or local CLI, keeping
 * native libvips/sharp binaries and large DSLR downloads completely off cPanel Passenger.
 */
import crypto from 'crypto';
import { google, drive_v3 } from 'googleapis';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import exifr from 'exifr';
import pLimit from 'p-limit';

const SUPPORTED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const FOLDER_MIME = 'application/vnd.google-apps.folder';
const SHORTCUT_MIME = 'application/vnd.google-apps.shortcut';
const MAX_CONCURRENCY = 4;
const INGEST_BATCH_SIZE = 50;
const OG_MAX_BYTES = 295 * 1024; // Hard cap <300 KB for reliable WhatsApp previews

interface WorkerArgs {
  eventSlug: string;
  triggeredBy: 'CRON' | 'ADMIN' | 'CLI';
  allowMassDelete: boolean;
  dryRun: boolean;
}

interface RemoteCategoryState {
  id: string;
  parentId: string | null;
  parentKey: string;
  level: 'DAY' | 'SESSION';
  slug: string;
  driveName: string;
  driveFolderId: string;
  sortOrder: number;
  sortOrderLocked: boolean;
  isDeletedInDrive: boolean;
  isHiddenByAdmin: boolean;
}

interface RemoteMediaState {
  driveFileId: string;
  categoryId: string;
  md5Checksum: string | null;
  driveModifiedAt: string | null;
  thumbUrl: string;
  largeUrl: string;
  ogUrl: string;
  isDeletedInDrive: boolean;
  isDuplicate: boolean;
  width: number;
  height: number;
}

interface EventStateResponse {
  event: {
    id: string;
    slug: string;
    title: string;
    driveFolderId: string;
    approvalRequired: boolean;
    excludedFolderNames: string[] | null;
    dayOrderMap: Record<string, number> | null;
  };
  categories: RemoteCategoryState[];
  media: RemoteMediaState[];
}

interface DriveDiscoveredCategory {
  driveFolderId: string;
  parentDriveFolderId: string | null;
  level: 'DAY' | 'SESSION';
  driveName: string;
}

interface DriveDiscoveredFile {
  id: string;
  name: string;
  mimeType: string;
  size: string | null;
  md5Checksum: string | null;
  createdTime: string | null;
  modifiedTime: string | null;
  categoryDriveFolderId: string;
}

function parseArgs(): WorkerArgs {
  const args = process.argv.slice(2);
  const getFlag = (name: string): string | undefined => {
    const prefix = `--${name}=`;
    const match = args.find((a) => a.startsWith(prefix));
    if (match) return match.slice(prefix.length);
    const idx = args.indexOf(`--${name}`);
    if (idx !== -1 && args[idx + 1]) return args[idx + 1];
    return undefined;
  };

  const eventSlug = getFlag('event') || process.env.GALLERY_EVENT_SLUG || 'jalsa-2026';
  const rawTrigger = (getFlag('trigger') || process.env.GALLERY_TRIGGERED_BY || 'CLI').toUpperCase();
  const triggeredBy: 'CRON' | 'ADMIN' | 'CLI' =
    rawTrigger === 'CRON' || rawTrigger === 'ADMIN' ? rawTrigger : 'CLI';
  const allowMassDelete =
    args.includes('--allow-mass-delete') ||
    getFlag('allow-mass-delete') === 'true' ||
    process.env.ALLOW_MASS_DELETE === 'true';
  const dryRun = args.includes('--dry-run');

  return { eventSlug, triggeredBy, allowMassDelete, dryRun };
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

async function withRetry<T>(label: string, fn: () => Promise<T>, maxRetries = 4): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err: any) {
      attempt++;
      const status = err?.code || err?.status || err?.response?.status;
      const retryable =
        status === 429 ||
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504 ||
        err?.code === 'ECONNRESET' ||
        err?.code === 'ETIMEDOUT';

      if (!retryable || attempt > maxRetries) {
        throw err;
      }
      const delayMs = Math.min(30_000, 1000 * Math.pow(2, attempt) + Math.random() * 500);
      console.warn(`[Retry ${attempt}/${maxRetries}] ${label} failed (${status || err?.message}). Waiting ${Math.round(delayMs)}ms...`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

function createDriveClient(): drive_v3.Drive {
  const saJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (saJson && saJson.trim()) {
    const credentials = JSON.parse(saJson);
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/drive.readonly'],
    });
    return google.drive({ version: 'v3', auth });
  }

  const clientId = requireEnv('GOOGLE_OAUTH_CLIENT_ID');
  const clientSecret = requireEnv('GOOGLE_OAUTH_CLIENT_SECRET');
  const refreshToken = requireEnv('GOOGLE_OAUTH_REFRESH_TOKEN');
  const oauth2 = new google.auth.OAuth2(clientId, clientSecret);
  oauth2.setCredentials({ refresh_token: refreshToken });
  return google.drive({ version: 'v3', auth: oauth2 });
}

function createR2Client(): { client: S3Client; bucket: string; publicBaseUrl: string } {
  const endpoint = requireEnv('R2_ENDPOINT').replace(/\/+$/, '');
  const accessKeyId = requireEnv('R2_ACCESS_KEY_ID');
  const secretAccessKey = requireEnv('R2_SECRET_ACCESS_KEY');
  const bucket = requireEnv('R2_BUCKET');
  const publicBaseUrl = requireEnv('R2_PUBLIC_BASE_URL').replace(/\/+$/, '');

  const client = new S3Client({
    region: 'auto',
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  });
  return { client, bucket, publicBaseUrl };
}

async function apiRequest<T = any>(
  baseUrl: string,
  token: string,
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<{ status: number; json: T }> {
  const res = await fetch(`${baseUrl.replace(/\/+$/, '')}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-Gallery-Sync-Token': token,
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const json = (await res.json().catch(() => ({}))) as T;
  if (!res.ok) {
    const msg = (json as any)?.message || `HTTP ${res.status}`;
    const err = new Error(`API ${options.method || 'GET'} ${path} failed (${res.status}): ${msg}`);
    (err as any).status = res.status;
    throw err;
  }
  return { status: res.status, json };
}

async function listFolderChildren(drive: drive_v3.Drive, folderId: string): Promise<drive_v3.Schema$File[]> {
  const results: drive_v3.Schema$File[] = [];
  let pageToken: string | undefined;

  do {
    const res = await withRetry(`drive.files.list(${folderId})`, () =>
      drive.files.list({
        q: `'${folderId}' in parents and trashed = false`,
        orderBy: 'name,createdTime',
        pageSize: 1000,
        pageToken,
        supportsAllDrives: true,
        includeItemsFromAllDrives: true,
        fields:
          'nextPageToken, files(id, name, mimeType, size, md5Checksum, createdTime, modifiedTime, shortcutDetails(targetId, targetMimeType))',
      })
    );
    if (res.data.files) results.push(...res.data.files);
    pageToken = res.data.nextPageToken || undefined;
  } while (pageToken);

  return results;
}

async function resolveDriveFileMetadata(
  drive: drive_v3.Drive,
  targetId: string
): Promise<drive_v3.Schema$File | null> {
  try {
    const res = await withRetry(`drive.files.get(${targetId})`, () =>
      drive.files.get({
        fileId: targetId,
        supportsAllDrives: true,
        fields: 'id, name, mimeType, size, md5Checksum, createdTime, modifiedTime, trashed',
      })
    );
    if (res.data.trashed) return null;
    return res.data;
  } catch (err: any) {
    console.warn(`Unable to resolve shortcut target ${targetId}: ${err?.message}`);
    return null;
  }
}

async function downloadDriveFileBuffer(drive: drive_v3.Drive, fileId: string): Promise<Buffer> {
  const res = await withRetry(`drive.download(${fileId})`, () =>
    drive.files.get(
      { fileId, alt: 'media', supportsAllDrives: true },
      { responseType: 'arraybuffer' }
    )
  );
  return Buffer.from(res.data as ArrayBuffer);
}

async function extractCapturedAtIso(buffer: Buffer): Promise<string | null> {
  try {
    const exif = await exifr.parse(buffer, ['DateTimeOriginal', 'CreateDate']);
    const raw = exif?.DateTimeOriginal ?? exif?.CreateDate;
    if (raw instanceof Date && !isNaN(raw.getTime())) {
      return raw.toISOString();
    }
  } catch {
    // Non-EXIF PNG/WebP or stripped JPEG — gracefully ignore
  }
  return null;
}

async function buildVariants(buffer: Buffer): Promise<{
  thumb: Buffer;
  large: Buffer;
  og: Buffer;
  width: number;
  height: number;
}> {
  // Auto-orient EXIF rotation and intentionally DO NOT call .withMetadata() (strips GPS/serials)
  const rotated = sharp(buffer, { failOn: 'none' }).rotate();
  const baseBuffer = await rotated.toBuffer();
  const meta = await sharp(baseBuffer).metadata();
  const origWidth = meta.width || 1600;
  const origHeight = meta.height || 1067;

  // Store post-rotation dimensions capped at 1600px max width matching lightbox asset aspect ratio
  const scale = origWidth > 1600 ? 1600 / origWidth : 1;
  const width = Math.max(1, Math.round(origWidth * scale));
  const height = Math.max(1, Math.round(origHeight * scale));

  const [thumb, large] = await Promise.all([
    sharp(baseBuffer)
      .resize({ width: 600, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer(),
    sharp(baseBuffer)
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer(),
  ]);

  // Dedicated 1200x630 JPEG (<300 KB) for WhatsApp / Facebook / X previews
  let ogQuality = 80;
  let og = await sharp(baseBuffer)
    .resize({ width: 1200, height: 630, fit: 'cover', position: 'attention' })
    .jpeg({ quality: ogQuality, progressive: true, mozjpeg: true })
    .toBuffer();

  while (og.length > OG_MAX_BYTES && ogQuality > 50) {
    ogQuality -= 10;
    og = await sharp(baseBuffer)
      .resize({ width: 1200, height: 630, fit: 'cover', position: 'attention' })
      .jpeg({ quality: ogQuality, progressive: true, mozjpeg: true })
      .toBuffer();
  }

  return { thumb, large, og, width, height };
}

async function uploadR2Object(
  r2: { client: S3Client; bucket: string; publicBaseUrl: string },
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  await withRetry(`r2.put(${key})`, () =>
    r2.client.send(
      new PutObjectCommand({
        Bucket: r2.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: 'public, max-age=31536000, immutable',
      })
    )
  );
  return `${r2.publicBaseUrl}/${key}`;
}

async function runPurgeCleanup(
  apiBaseUrl: string,
  syncToken: string,
  r2: { client: S3Client; bucket: string; publicBaseUrl: string }
): Promise<void> {
  const { json } = await apiRequest<{ data: Array<{ id: string; keys: string[] }> }>(
    apiBaseUrl,
    syncToken,
    '/gallery/internal/purge-queue'
  );
  const queue = json.data || [];
  if (queue.length === 0) return;

  const purgedIds: string[] = [];
  for (const item of queue) {
    let allOk = true;
    for (const key of item.keys) {
      try {
        await r2.client.send(new DeleteObjectCommand({ Bucket: r2.bucket, Key: key }));
      } catch (err: any) {
        allOk = false;
        console.warn(`Failed to delete expired R2 key ${key}: ${err?.message}`);
      }
    }
    if (allOk) purgedIds.push(item.id);
  }
  if (purgedIds.length > 0) {
    await apiRequest(apiBaseUrl, syncToken, '/gallery/internal/purge-ack', {
      method: 'POST',
      body: { ids: purgedIds },
    });
    console.log(`[Purge] Cleaned ${purgedIds.length} expired Drive-deleted media item(s) from R2.`);
  }
}

async function main(): Promise<void> {
  const args = parseArgs();
  const apiBaseUrl = requireEnv('GALLERY_API_BASE_URL');
  const syncToken = requireEnv('GALLERY_SYNC_TOKEN');
  const runId = `${args.eventSlug}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;

  console.log(`[Gallery Sync] Starting run=${runId} event=${args.eventSlug} trigger=${args.triggeredBy} dryRun=${args.dryRun}`);

  const drive = createDriveClient();
  const r2 = createR2Client();

  const stateRes = await apiRequest<{ data: EventStateResponse }>(
    apiBaseUrl,
    syncToken,
    `/gallery/internal/${encodeURIComponent(args.eventSlug)}/state`
  );
  const state = stateRes.json.data;
  const event = state.event;
  const excludedSet = new Set(
    (Array.isArray(event.excludedFolderNames) ? event.excludedFolderNames : []).map((n) =>
      String(n).trim().toLowerCase()
    )
  );

  // Acquire atomic lock before scanning
  await apiRequest(apiBaseUrl, syncToken, `/gallery/internal/${encodeURIComponent(args.eventSlug)}/sync/lock`, {
    method: 'POST',
    body: { runId, triggeredBy: args.triggeredBy, ttlSeconds: 600 },
  });

  const erroredFolderIds = new Set<string>();
  const discoveredCats: DriveDiscoveredCategory[] = [];
  const discoveredFiles: DriveDiscoveredFile[] = [];
  const seenFolderIds = new Set<string>();
  const seenFileIds = new Set<string>();
  const shortcutVisited = new Set<string>();
  let unsupportedSkipped = 0;
  let foldersScanned = 0;
  let filesSynced = 0;
  let filesSkippedUnchanged = 0;
  const fileErrors: Array<{ fileId: string; name: string; error: string }> = [];

  try {
    const collectFilesRecursive = async (
      folderId: string,
      targetSessionDriveFolderId: string
    ): Promise<void> => {
      foldersScanned++;
      let children: drive_v3.Schema$File[];
      try {
        children = await listFolderChildren(drive, folderId);
      } catch (err: any) {
        console.error(`[Drive Error] Failed listing folder ${folderId}: ${err?.message}`);
        erroredFolderIds.add(folderId);
        erroredFolderIds.add(targetSessionDriveFolderId);
        return;
      }

      for (const item of children) {
        if (!item.id || !item.name || !item.mimeType) continue;
        if (item.mimeType === FOLDER_MIME) {
          if (excludedSet.has(item.name.trim().toLowerCase())) continue;
          // Level 3+ subfolder: flatten into parent Level 2 session
          await collectFilesRecursive(item.id, targetSessionDriveFolderId);
          continue;
        }

        let effective = item;
        if (item.mimeType === SHORTCUT_MIME) {
          const targetId = item.shortcutDetails?.targetId;
          if (!targetId || shortcutVisited.has(targetId)) {
            unsupportedSkipped++;
            continue;
          }
          shortcutVisited.add(targetId);
          const resolved = await resolveDriveFileMetadata(drive, targetId);
          if (!resolved || !resolved.id || !resolved.mimeType) {
            unsupportedSkipped++;
            continue;
          }
          if (resolved.mimeType === FOLDER_MIME) {
            await collectFilesRecursive(resolved.id, targetSessionDriveFolderId);
            continue;
          }
          effective = resolved;
        }

        if (!SUPPORTED_IMAGE_MIMES.has(effective.mimeType || '')) {
          unsupportedSkipped++;
          continue;
        }

        seenFileIds.add(effective.id!);
        discoveredFiles.push({
          id: effective.id!,
          name: effective.name || item.name,
          mimeType: effective.mimeType!,
          size: effective.size ?? null,
          md5Checksum: effective.md5Checksum ?? null,
          createdTime: effective.createdTime ?? null,
          modifiedTime: effective.modifiedTime ?? null,
          categoryDriveFolderId: targetSessionDriveFolderId,
        });
      }
    };

    // Level 1: Day folders inside root
    const dayItems = await listFolderChildren(drive, event.driveFolderId);
    foldersScanned++;
    const dayFolders = dayItems.filter(
      (f) => f.mimeType === FOLDER_MIME && f.id && f.name && !excludedSet.has(f.name.trim().toLowerCase())
    );

    for (const day of dayFolders) {
      const dayId = day.id!;
      const dayName = day.name!;
      seenFolderIds.add(dayId);
      discoveredCats.push({
        driveFolderId: dayId,
        parentDriveFolderId: null,
        level: 'DAY',
        driveName: dayName,
      });

      let dayChildren: drive_v3.Schema$File[];
      try {
        dayChildren = await listFolderChildren(drive, dayId);
        foldersScanned++;
      } catch (err: any) {
        console.error(`[Drive Error] Failed listing day folder ${dayName} (${dayId}): ${err?.message}`);
        erroredFolderIds.add(dayId);
        continue;
      }

      const looseFiles: drive_v3.Schema$File[] = [];
      for (const child of dayChildren) {
        if (!child.id || !child.name || !child.mimeType) continue;
        if (child.mimeType === FOLDER_MIME) {
          if (excludedSet.has(child.name.trim().toLowerCase())) continue;
          seenFolderIds.add(child.id);
          discoveredCats.push({
            driveFolderId: child.id,
            parentDriveFolderId: dayId,
            level: 'SESSION',
            driveName: child.name,
          });
          await collectFilesRecursive(child.id, child.id);
        } else {
          looseFiles.push(child);
        }
      }

      // Loose files inside a Day folder -> synthetic "General" session
      if (looseFiles.length > 0) {
        const generalFolderId = `general:${dayId}`;
        const validLoose: DriveDiscoveredFile[] = [];
        for (const lf of looseFiles) {
          if (!lf.id || !lf.name || !lf.mimeType) continue;
          let effective = lf;
          if (lf.mimeType === SHORTCUT_MIME && lf.shortcutDetails?.targetId) {
            const targetId = lf.shortcutDetails.targetId;
            if (shortcutVisited.has(targetId)) {
              unsupportedSkipped++;
              continue;
            }
            shortcutVisited.add(targetId);
            const resolved = await resolveDriveFileMetadata(drive, targetId);
            if (!resolved || !resolved.id || !resolved.mimeType) {
              unsupportedSkipped++;
              continue;
            }
            effective = resolved;
          }
          if (!SUPPORTED_IMAGE_MIMES.has(effective.mimeType || '')) {
            unsupportedSkipped++;
            continue;
          }
          seenFileIds.add(effective.id!);
          validLoose.push({
            id: effective.id!,
            name: effective.name || lf.name,
            mimeType: effective.mimeType!,
            size: effective.size ?? null,
            md5Checksum: effective.md5Checksum ?? null,
            createdTime: effective.createdTime ?? null,
            modifiedTime: effective.modifiedTime ?? null,
            categoryDriveFolderId: generalFolderId,
          });
        }
        if (validLoose.length > 0) {
          seenFolderIds.add(generalFolderId);
          discoveredCats.push({
            driveFolderId: generalFolderId,
            parentDriveFolderId: dayId,
            level: 'SESSION',
            driveName: 'General',
          });
          discoveredFiles.push(...validLoose);
        }
      }
    }

    console.log(
      `[Scan Complete] folders=${foldersScanned} categories=${discoveredCats.length} images=${discoveredFiles.length} unsupportedSkipped=${unsupportedSkipped}`
    );

    if (args.dryRun) {
      await apiRequest(apiBaseUrl, syncToken, `/gallery/internal/${encodeURIComponent(args.eventSlug)}/sync/finalize`, {
        method: 'POST',
        body: {
          runId,
          status: 'SUCCESS',
          foldersScanned,
          unsupportedSkipped,
          errorSummary: 'Dry run completed without modifying media.',
        },
      });
      return;
    }

    // Ingest discovered categories first so parent DAYs always exist
    for (let i = 0; i < discoveredCats.length; i += INGEST_BATCH_SIZE) {
      const batch = discoveredCats.slice(i, i + INGEST_BATCH_SIZE);
      await apiRequest(apiBaseUrl, syncToken, `/gallery/internal/${encodeURIComponent(args.eventSlug)}/sync/ingest`, {
        method: 'POST',
        body: { runId, categories: batch },
      });
    }

    const existingMediaByDriveId = new Map(state.media.map((m) => [m.driveFileId, m]));
    const existingCatDriveIdByInternalId = new Map(state.categories.map((c) => [c.id, c.driveFolderId]));
    // Track processed MD5s per session so identical duplicates reuse R2 objects (purge-queue protects shared URLs!)
    const uploadedByCategoryMd5 = new Map<
      string,
      { thumbUrl: string; largeUrl: string; ogUrl: string; width: number; height: number }
    >();
    for (const m of state.media) {
      if (m.md5Checksum && !m.isDeletedInDrive && m.thumbUrl && m.largeUrl && m.ogUrl) {
        const catDriveId = existingCatDriveIdByInternalId.get(m.categoryId);
        if (catDriveId) {
          uploadedByCategoryMd5.set(`${catDriveId}::${m.md5Checksum}`, {
            thumbUrl: m.thumbUrl,
            largeUrl: m.largeUrl,
            ogUrl: m.ogUrl,
            width: m.width,
            height: m.height,
          });
        }
      }
    }

    const limit = pLimit(MAX_CONCURRENCY);
    const ingestQueue: any[] = [];
    let lastHeartbeatAt = Date.now();

    const flushIngestQueue = async (force = false): Promise<void> => {
      if (ingestQueue.length === 0) return;
      if (!force && ingestQueue.length < INGEST_BATCH_SIZE) return;
      const batch = ingestQueue.splice(0, INGEST_BATCH_SIZE);
      await apiRequest(apiBaseUrl, syncToken, `/gallery/internal/${encodeURIComponent(args.eventSlug)}/sync/ingest`, {
        method: 'POST',
        body: { runId, media: batch },
      });
    };

    const maybeHeartbeat = async (): Promise<void> => {
      if (Date.now() - lastHeartbeatAt < 45_000) return;
      lastHeartbeatAt = Date.now();
      await apiRequest(apiBaseUrl, syncToken, `/gallery/internal/${encodeURIComponent(args.eventSlug)}/sync/heartbeat`, {
        method: 'POST',
        body: {
          runId,
          ttlSeconds: 600,
          foldersScanned,
          filesSynced,
          filesSkippedUnchanged,
          unsupportedSkipped,
          failedCount: fileErrors.length,
        },
      });
    };

    await Promise.all(
      discoveredFiles.map((file) =>
        limit(async () => {
          const existing = existingMediaByDriveId.get(file.id);
          const sameMod =
            existing?.driveModifiedAt && file.modifiedTime
              ? new Date(existing.driveModifiedAt).getTime() === new Date(file.modifiedTime).getTime()
              : existing?.driveModifiedAt === file.modifiedTime;
          const sameMd5 = Boolean(existing?.md5Checksum && file.md5Checksum && existing.md5Checksum === file.md5Checksum);
          const existingCatDriveId = existing ? existingCatDriveIdByInternalId.get(existing.categoryId) : undefined;
          const sameCategory = existingCatDriveId === file.categoryDriveFolderId;

          if (
            existing &&
            !existing.isDeletedInDrive &&
            sameMd5 &&
            sameMod &&
            sameCategory &&
            existing.thumbUrl &&
            existing.largeUrl &&
            existing.ogUrl
          ) {
            filesSkippedUnchanged++;
            await maybeHeartbeat();
            return;
          }

          // Reuse already-uploaded R2 assets when moving a file OR encountering an identical MD5 copy in the same session
          const dedupKey = file.md5Checksum ? `${file.categoryDriveFolderId}::${file.md5Checksum}` : null;
          const reused =
            existing && sameMd5 && existing.thumbUrl && existing.largeUrl && existing.ogUrl
              ? {
                  thumbUrl: existing.thumbUrl,
                  largeUrl: existing.largeUrl,
                  ogUrl: existing.ogUrl,
                  width: existing.width,
                  height: existing.height,
                }
              : dedupKey
                ? uploadedByCategoryMd5.get(dedupKey)
                : undefined;

          if (reused) {
            ingestQueue.push({
              driveFileId: file.id,
              categoryDriveFolderId: file.categoryDriveFolderId,
              fileName: file.name,
              mimeType: file.mimeType,
              md5Checksum: file.md5Checksum,
              width: reused.width,
              height: reused.height,
              fileSize: file.size,
              thumbUrl: reused.thumbUrl,
              largeUrl: reused.largeUrl,
              ogUrl: reused.ogUrl,
              driveCreatedAt: file.createdTime,
              driveModifiedAt: file.modifiedTime,
            });
            filesSynced++;
            await flushIngestQueue();
            await maybeHeartbeat();
            return;
          }

          try {
            const rawBuffer = await downloadDriveFileBuffer(drive, file.id);
            const [capturedAt, variants] = await Promise.all([
              extractCapturedAtIso(rawBuffer),
              buildVariants(rawBuffer),
            ]);

            const baseKey = `gallery/${event.slug}/${file.id}`;
            const [thumbUrl, largeUrl, ogUrl] = await Promise.all([
              uploadR2Object(r2, `${baseKey}_w600.webp`, variants.thumb, 'image/webp'),
              uploadR2Object(r2, `${baseKey}_w1600.webp`, variants.large, 'image/webp'),
              uploadR2Object(r2, `${baseKey}_og.jpg`, variants.og, 'image/jpeg'),
            ]);

            if (dedupKey) {
              uploadedByCategoryMd5.set(dedupKey, {
                thumbUrl,
                largeUrl,
                ogUrl,
                width: variants.width,
                height: variants.height,
              });
            }

            ingestQueue.push({
              driveFileId: file.id,
              categoryDriveFolderId: file.categoryDriveFolderId,
              fileName: file.name,
              mimeType: file.mimeType,
              md5Checksum: file.md5Checksum,
              width: variants.width,
              height: variants.height,
              fileSize: file.size,
              thumbUrl,
              largeUrl,
              ogUrl,
              capturedAt,
              driveCreatedAt: file.createdTime,
              driveModifiedAt: file.modifiedTime,
            });
            filesSynced++;
            if (filesSynced % 20 === 0) {
              console.log(`[Progress] synced=${filesSynced} skipped=${filesSkippedUnchanged} failed=${fileErrors.length}`);
            }
          } catch (err: any) {
            console.error(`[File Error] ${file.name} (${file.id}): ${err?.message}`);
            fileErrors.push({
              fileId: file.id,
              name: file.name,
              error: err?.message || String(err),
            });
          }

          await flushIngestQueue();
          await maybeHeartbeat();
        })
      )
    );

    // Flush remaining queued records
    while (ingestQueue.length > 0) {
      await flushIngestQueue(true);
    }

    const finalStatus: 'SUCCESS' | 'PARTIAL' =
      fileErrors.length > 0 || erroredFolderIds.size > 0 ? 'PARTIAL' : 'SUCCESS';

    await apiRequest(apiBaseUrl, syncToken, `/gallery/internal/${encodeURIComponent(args.eventSlug)}/sync/finalize`, {
      method: 'POST',
      body: {
        runId,
        status: finalStatus,
        seenFolderIds: Array.from(seenFolderIds),
        seenFileIds: Array.from(seenFileIds),
        erroredFolderIds: Array.from(erroredFolderIds),
        allowMassDelete: args.allowMassDelete,
        foldersScanned,
        filesSynced,
        filesSkippedUnchanged,
        unsupportedSkipped,
        failedCount: fileErrors.length,
        errorSummary:
          fileErrors.length > 0
            ? `${fileErrors.length} file(s) failed to process and will retry next sync.`
            : erroredFolderIds.size > 0
              ? `${erroredFolderIds.size} folder(s) could not be listed; their existing files were kept intact.`
              : null,
        details: {
          sampleErrors: fileErrors.slice(0, 25),
        },
      },
    });

    await runPurgeCleanup(apiBaseUrl, syncToken, r2).catch((err) => {
      console.warn(`[Purge Warning] ${err?.message}`);
    });

    console.log(
      `[Gallery Sync] Completed status=${finalStatus} synced=${filesSynced} unchanged=${filesSkippedUnchanged} unsupported=${unsupportedSkipped} failed=${fileErrors.length}`
    );
  } catch (err: any) {
    console.error(`[Gallery Sync FATAL] ${err?.stack || err?.message}`);
    await apiRequest(apiBaseUrl, syncToken, `/gallery/internal/${encodeURIComponent(args.eventSlug)}/sync/finalize`, {
      method: 'POST',
      body: {
        runId,
        status: 'FAILED',
        foldersScanned,
        filesSynced,
        filesSkippedUnchanged,
        unsupportedSkipped,
        failedCount: fileErrors.length,
        errorSummary: err?.message || 'Fatal sync worker failure',
      },
    }).catch(() => {});
    process.exitCode = 1;
  }
}

main();
