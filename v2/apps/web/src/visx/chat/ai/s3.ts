/**
 * Minimal S3 client using fetch + AWS Signature V4.
 * Zero dependencies — uses Node built-in crypto (server-side only).
 *
 * Supports any S3-compatible service: AWS S3, Cloudflare R2, MinIO, DO Spaces.
 * Uses path-style URLs for maximum compatibility.
 *
 * Env vars:
 *   S3_BUCKET          — bucket name (e.g. "anlak-workspaces")
 *   S3_ENDPOINT        — full URL (e.g. "https://s3.eu-west-1.amazonaws.com" or "https://minio.example.com:9000")
 *   S3_REGION          — region (default: "us-east-1")
 *   S3_ACCESS_KEY_ID   — access key (also reads AWS_ACCESS_KEY_ID)
 *   S3_SECRET_ACCESS_KEY — secret key (also reads AWS_SECRET_ACCESS_KEY)
 *   S3_WORKSPACE_PREFIX — key prefix to isolate workspace files (default: "workspace/")
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

function getEnv(key: string): string | undefined {
  // Astro/Vite loads .env into import.meta.env; process.env is a fallback for production Docker
  const meta = import.meta.env?.[key] as string | undefined;
  if (meta) return meta;
  try { return (globalThis as any).process?.env?.[key]; } catch { return undefined; }
}

// Lazy-loaded crypto module (ESM-compatible)
let _crypto: any = null;
async function getCrypto(): Promise<any> {
  if (!_crypto) {
    // Dynamic string to avoid TS module resolution + vite-ignore for Vite
    const mod = 'node:' + 'crypto';
    _crypto = await (Function('m', 'return import(m)') as (m: string) => Promise<any>)(mod);
  }
  return _crypto.default || _crypto;
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

export interface S3Config {
  bucket: string;
  endpoint: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  prefix: string; // key prefix to isolate workspace files within the bucket
}

export function getS3Config(): S3Config | null {
  const bucket = getEnv('S3_BUCKET');
  const endpoint = getEnv('S3_ENDPOINT');
  const region = getEnv('S3_REGION') || 'us-east-1';
  const accessKeyId = getEnv('S3_ACCESS_KEY_ID') || getEnv('S3_ACCESS_KEY') || getEnv('AWS_ACCESS_KEY_ID');
  const secretAccessKey = getEnv('S3_SECRET_ACCESS_KEY') || getEnv('S3_SECRET_KEY') || getEnv('AWS_SECRET_ACCESS_KEY');
  if (!bucket || !endpoint || !accessKeyId || !secretAccessKey) return null;
  const prefix = (getEnv('S3_WORKSPACE_PREFIX') || 'workspace/').replace(/\/*$/, '/');
  return { bucket, endpoint: endpoint.replace(/\/+$/, ''), region, accessKeyId, secretAccessKey, prefix };
}

/** Prepend the workspace prefix to a key. */
export function prefixKey(config: S3Config, key: string): string {
  return config.prefix + key;
}

// ---------------------------------------------------------------------------
// AWS Signature V4
// ---------------------------------------------------------------------------

function hmacSha256(cryptoMod: any, key: any, data: string, encoding?: 'hex'): any {
  const h = cryptoMod.createHmac('sha256', key).update(data);
  return encoding ? h.digest(encoding) : h.digest();
}

function sha256Hex(cryptoMod: any, data: string): string {
  return cryptoMod.createHash('sha256').update(data).digest('hex');
}

function deriveSigningKey(cryptoMod: any, secret: string, date: string, region: string): any {
  const kDate = hmacSha256(cryptoMod, `AWS4${secret}`, date);
  const kRegion = hmacSha256(cryptoMod, kDate, region);
  const kService = hmacSha256(cryptoMod, kRegion, 's3');
  return hmacSha256(cryptoMod, kService, 'aws4_request');
}

/**
 * Sign a request with AWS Signature V4 and execute it via fetch.
 */
async function s3Fetch(
  method: string,
  url: string,
  config: S3Config,
  body = '',
  extraHeaders: Record<string, string> = {},
): Promise<Response> {
  const cryptoMod = await getCrypto();
  const u = new URL(url);
  const datetime = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const date = datetime.slice(0, 8);
  const payloadHash = sha256Hex(cryptoMod, body);

  // Headers for signing (includes host — required by Sig V4)
  const signingHeaders: Record<string, string> = {
    host: u.host,
    'x-amz-date': datetime,
    'x-amz-content-sha256': payloadHash,
    ...Object.fromEntries(Object.entries(extraHeaders).map(([k, v]) => [k.toLowerCase(), v])),
  };

  // Canonical components
  const sortedKeys = Object.keys(signingHeaders).sort();
  const canonicalHeaders = sortedKeys.map(k => `${k}:${signingHeaders[k].trim()}`).join('\n') + '\n';
  const signedHeaders = sortedKeys.join(';');

  const qsParams = [...u.searchParams.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const canonicalQS = qsParams.map(([k, v]) =>
    `${encodeURIComponent(k)}=${encodeURIComponent(v)}`
  ).join('&');

  const canonicalRequest = [method, u.pathname, canonicalQS, canonicalHeaders, signedHeaders, payloadHash].join('\n');

  // String to sign
  const scope = `${date}/${config.region}/s3/aws4_request`;
  const stringToSign = ['AWS4-HMAC-SHA256', datetime, scope, sha256Hex(cryptoMod, canonicalRequest)].join('\n');

  // Signature
  const sigKey = deriveSigningKey(cryptoMod, config.secretAccessKey, date, config.region);
  const signature = hmacSha256(cryptoMod, sigKey, stringToSign, 'hex') as string;
  const auth = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  // Fetch headers (host set automatically by fetch — don't include it)
  const fetchHeaders: Record<string, string> = {
    'x-amz-date': datetime,
    'x-amz-content-sha256': payloadHash,
    authorization: auth,
  };
  for (const [k, v] of Object.entries(extraHeaders)) {
    fetchHeaders[k.toLowerCase()] = v;
  }

  const hasBody = body && method !== 'GET' && method !== 'HEAD';
  return fetch(url, {
    method,
    headers: fetchHeaders,
    ...(hasBody ? { body } : {}),
  });
}

// ---------------------------------------------------------------------------
// URL builder (path-style)
// ---------------------------------------------------------------------------

function s3Url(config: S3Config, key?: string, query?: Record<string, string>): string {
  let url = `${config.endpoint}/${config.bucket}`;
  if (key) {
    url += '/' + key.split('/').map(s => encodeURIComponent(s)).join('/');
  }
  if (query && Object.keys(query).length > 0) {
    url += '?' + Object.entries(query)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');
  }
  return url;
}

// ---------------------------------------------------------------------------
// S3 Operations
// ---------------------------------------------------------------------------

/** Get object content. Returns null if not found. */
export async function s3Get(config: S3Config, key: string): Promise<{ content: string; size: number } | null> {
  const res = await s3Fetch('GET', s3Url(config, key), config);
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) throw new Error(`S3 GET ${key}: ${res.status} ${await res.text()}`);
  const content = await res.text();
  return { content, size: parseInt(res.headers.get('content-length') || String(content.length)) };
}

/** Put object. */
export async function s3Put(config: S3Config, key: string, content: string): Promise<void> {
  const res = await s3Fetch('PUT', s3Url(config, key), config, content, {
    'content-type': 'text/plain; charset=utf-8',
  });
  if (!res.ok) throw new Error(`S3 PUT ${key}: ${res.status} ${await res.text()}`);
}

/** Head object — returns size in bytes, or null if not found. */
export async function s3Head(config: S3Config, key: string): Promise<number | null> {
  const res = await s3Fetch('HEAD', s3Url(config, key), config);
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) return null;
  return parseInt(res.headers.get('content-length') || '0');
}

export interface S3ListItem {
  name: string;
  type: 'file' | 'directory';
  size?: number;
}

/** List objects under a prefix (one level, using delimiter '/'). */
export async function s3List(config: S3Config, prefix: string): Promise<S3ListItem[]> {
  const normalizedPrefix = prefix === '' || prefix === '.' ? '' : (prefix.endsWith('/') ? prefix : prefix + '/');

  const url = s3Url(config, undefined, {
    'list-type': '2',
    ...(normalizedPrefix ? { prefix: normalizedPrefix } : {}),
    delimiter: '/',
  });

  const res = await s3Fetch('GET', url, config);
  if (!res.ok) throw new Error(`S3 LIST ${prefix}: ${res.status} ${await res.text()}`);

  const xml = await res.text();
  const items: S3ListItem[] = [];

  // Parse <Contents> (files)
  const contentsRe = /<Contents>[\s\S]*?<Key>(.*?)<\/Key>[\s\S]*?<Size>(\d+)<\/Size>[\s\S]*?<\/Contents>/g;
  let match;
  while ((match = contentsRe.exec(xml)) !== null) {
    const name = match[1].slice(normalizedPrefix.length);
    if (name && !name.includes('/')) {
      items.push({ name, type: 'file', size: parseInt(match[2]) });
    }
  }

  // Parse <CommonPrefixes> (directories)
  const prefixRe = /<CommonPrefixes>\s*<Prefix>(.*?)<\/Prefix>\s*<\/CommonPrefixes>/g;
  while ((match = prefixRe.exec(xml)) !== null) {
    const name = match[1].slice(normalizedPrefix.length).replace(/\/$/, '');
    if (name) {
      items.push({ name, type: 'directory' });
    }
  }

  return items;
}

/** Delete object (no error if already absent). */
export async function s3Delete(config: S3Config, key: string): Promise<void> {
  const res = await s3Fetch('DELETE', s3Url(config, key), config);
  if (!res.ok && res.status !== 404) throw new Error(`S3 DELETE ${key}: ${res.status}`);
}
