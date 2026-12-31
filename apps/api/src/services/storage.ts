import crypto from 'crypto';
import path from 'path';
import fs from 'fs';

export interface StorageResult {
  url: string;
  driver: 'local' | 's3' | 'r2' | 'cloudinary';
  filename: string;
  size: number;
  mimeType: string;
}

export interface StorageProvider {
  uploadFile(file: Express.Multer.File, folder?: string): Promise<StorageResult>;
  deleteFile(fileUrl: string): Promise<boolean>;
}

export interface R2Config {
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicBaseUrl: string;
}

export function getR2Config(): R2Config | null {
  const endpoint = (process.env.R2_ENDPOINT || '').replace(/\/+$/, '');
  const accessKeyId = process.env.R2_ACCESS_KEY_ID || '';
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || '';
  const bucket = process.env.R2_BUCKET || '';
  const publicBaseUrl = (process.env.R2_PUBLIC_BASE_URL || '').replace(/\/+$/, '');

  if (!endpoint || !accessKeyId || !secretAccessKey || !bucket || !publicBaseUrl) {
    return null;
  }

  return { endpoint, accessKeyId, secretAccessKey, bucket, publicBaseUrl };
}

function hmacSha256(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256Hex(data: string | Buffer): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function toAmzDate(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, '');
  return {
    amzDate: iso,
    dateStamp: iso.slice(0, 8),
  };
}

function encodeRfc3986(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (c) =>
    `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

export function sanitizeDownloadFilename(rawName: string, fallback = 'jalsa-photo.webp'): string {
  const stripped = rawName
    .replace(/[\r\n\0\\/"<>|:*?]/g, '')
    .trim();
  const safe = stripped || fallback;
  return safe.length > 180 ? safe.slice(0, 180) : safe;
}

export function buildContentDispositionAttachment(rawName: string): string {
  const safe = sanitizeDownloadFilename(rawName);
  const asciiFallback = safe.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '') || 'jalsa-photo.webp';
  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeRfc3986(safe)}`;
}

/**
 * Pure Node crypto AWS SigV4 presigner for Cloudflare R2 (zero extra runtime deps on cPanel).
 */
export function presignR2GetObject(params: {
  objectKey: string;
  downloadFilename?: string;
  expiresInSeconds?: number;
  now?: Date;
}): string | null {
  const cfg = getR2Config();
  if (!cfg) return null;

  const expires = Math.min(3600, Math.max(60, params.expiresInSeconds ?? 300));
  const { amzDate, dateStamp } = toAmzDate(params.now ?? new Date());
  const region = 'auto';
  const service = 's3';
  const endpointUrl = new URL(cfg.endpoint);
  const host = endpointUrl.host;

  const cleanKey = params.objectKey.replace(/^\/+/, '');
  const encodedKey = cleanKey.split('/').map(encodeRfc3986).join('/');
  const canonicalUri = `/${encodeRfc3986(cfg.bucket)}/${encodedKey}`;

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const queryParams: Record<string, string> = {
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${cfg.accessKeyId}/${credentialScope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expires),
    'X-Amz-SignedHeaders': 'host',
  };

  if (params.downloadFilename) {
    queryParams['response-content-disposition'] = buildContentDispositionAttachment(
      params.downloadFilename
    );
  }

  const canonicalQuery = Object.keys(queryParams)
    .sort()
    .map((k) => `${encodeRfc3986(k)}=${encodeRfc3986(queryParams[k])}`)
    .join('&');

  const canonicalHeaders = `host:${host}\n`;
  const canonicalRequest = [
    'GET',
    canonicalUri,
    canonicalQuery,
    canonicalHeaders,
    'host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${cfg.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  return `${endpointUrl.protocol}//${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

export function extractR2KeyFromUrl(url: string): string | null {
  const cfg = getR2Config();
  if (!cfg) return null;
  if (url.startsWith(`${cfg.publicBaseUrl}/`)) {
    return url.slice(cfg.publicBaseUrl.length + 1).split('?')[0];
  }
  const bucketPrefix = `${cfg.endpoint}/${cfg.bucket}/`;
  if (url.startsWith(bucketPrefix)) {
    return url.slice(bucketPrefix.length).split('?')[0];
  }
  return null;
}

function buildSignedR2Headers(params: {
  method: 'PUT' | 'DELETE';
  cfg: R2Config;
  objectKey: string;
  body?: Buffer;
  contentType?: string;
  cacheControl?: string;
}): { url: string; headers: Record<string, string> } {
  const { amzDate, dateStamp } = toAmzDate(new Date());
  const region = 'auto';
  const service = 's3';
  const endpointUrl = new URL(params.cfg.endpoint);
  const host = endpointUrl.host;

  const cleanKey = params.objectKey.replace(/^\/+/, '');
  const encodedKey = cleanKey.split('/').map(encodeRfc3986).join('/');
  const canonicalUri = `/${encodeRfc3986(params.cfg.bucket)}/${encodedKey}`;
  const payloadHash = sha256Hex(params.body ?? Buffer.alloc(0));

  const headerMap: Record<string, string> = {
    host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };
  if (params.contentType) {
    headerMap['content-type'] = params.contentType;
  }
  if (params.cacheControl) {
    headerMap['cache-control'] = params.cacheControl;
  }

  const sortedKeys = Object.keys(headerMap).sort();
  const canonicalHeaders = sortedKeys.map((k) => `${k}:${headerMap[k]}\n`).join('');
  const signedHeaders = sortedKeys.join(';');

  const canonicalRequest = [
    params.method,
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${params.cfg.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign, 'utf8').digest('hex');

  const headers: Record<string, string> = {
    Authorization: `AWS4-HMAC-SHA256 Credential=${params.cfg.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };
  if (params.contentType) headers['Content-Type'] = params.contentType;
  if (params.cacheControl) headers['Cache-Control'] = params.cacheControl;

  return {
    url: `${endpointUrl.protocol}//${host}${canonicalUri}`,
    headers,
  };
}

class LocalStorageProvider implements StorageProvider {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.resolve(__dirname, '../../uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<StorageResult> {
    return {
      url: `/uploads/${file.filename}`,
      driver: 'local',
      filename: file.filename,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  async deleteFile(fileUrl: string): Promise<boolean> {
    try {
      const filename = path.basename(fileUrl);
      const filePath = path.join(this.uploadDir, filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
}

class R2StorageProvider implements StorageProvider {
  private cfg: R2Config;

  constructor(cfg: R2Config) {
    this.cfg = cfg;
  }

  async uploadFile(file: Express.Multer.File, folder = 'media'): Promise<StorageResult> {
    const fileBuffer = file.buffer ?? fs.readFileSync(file.path);
    const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
    const objectKey = cleanFolder ? `${cleanFolder}/${file.filename}` : file.filename;

    const { url, headers } = buildSignedR2Headers({
      method: 'PUT',
      cfg: this.cfg,
      objectKey,
      body: fileBuffer,
      contentType: file.mimetype,
      cacheControl: 'public, max-age=31536000, immutable',
    });

    const response = await fetch(url, {
      method: 'PUT',
      headers,
      body: new Uint8Array(fileBuffer),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`R2 upload failed (${response.status}): ${errText}`);
    }

    return {
      url: `${this.cfg.publicBaseUrl}/${objectKey}`,
      driver: 'r2',
      filename: file.filename,
      size: fileBuffer.length,
      mimeType: file.mimetype,
    };
  }

  async deleteFile(fileUrl: string): Promise<boolean> {
    try {
      const objectKey = extractR2KeyFromUrl(fileUrl) || fileUrl.replace(/^\/+/, '');
      if (!objectKey) return false;

      const { url, headers } = buildSignedR2Headers({
        method: 'DELETE',
        cfg: this.cfg,
        objectKey,
      });

      const response = await fetch(url, { method: 'DELETE', headers });
      return response.ok || response.status === 204 || response.status === 404;
    } catch {
      return false;
    }
  }
}

export function getStorageProvider(): StorageProvider {
  const driver = (process.env.STORAGE_DRIVER || 'local').toLowerCase();
  if (driver === 'r2' || driver === 's3') {
    const r2Cfg = getR2Config();
    if (!r2Cfg) {
      throw new Error(
        'STORAGE_DRIVER is set to r2/s3, but R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, or R2_PUBLIC_BASE_URL is missing.'
      );
    }
    return new R2StorageProvider(r2Cfg);
  }
  return new LocalStorageProvider();
}
