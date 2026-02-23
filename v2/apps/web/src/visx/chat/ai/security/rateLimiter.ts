/**
 * Rate Limiter — sliding window per IP.
 *
 * In-memory rate limiting with no external dependencies.
 * Configurable per-route limits with automatic cleanup.
 */

interface WindowEntry {
  timestamps: number[];
}

/** Per-route rate limit configuration. */
export interface RateLimitConfig {
  /** Max requests allowed in the window. */
  max: number;
  /** Window size in milliseconds. */
  windowMs: number;
}

/** Default limits per route prefix. */
export const ROUTE_LIMITS: Record<string, RateLimitConfig> = {
  '/api/chat': { max: 20, windowMs: 60_000 },
  '/api/form-submit': { max: 10, windowMs: 60_000 },
  '/api/': { max: 60, windowMs: 60_000 },
};

/** In-memory store: route → IP → timestamps. */
const store = new Map<string, Map<string, WindowEntry>>();

/** Cleanup interval — remove expired entries every 5 minutes. */
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let cleanupTimer: ReturnType<typeof setInterval> | null = null;

function startCleanup() {
  if (cleanupTimer) return;
  cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [route, ipMap] of store) {
      for (const [ip, entry] of ipMap) {
        // Remove timestamps older than the largest window
        const maxWindow = Math.max(...Object.values(ROUTE_LIMITS).map(r => r.windowMs));
        entry.timestamps = entry.timestamps.filter(t => now - t < maxWindow);
        if (entry.timestamps.length === 0) {
          ipMap.delete(ip);
        }
      }
      if (ipMap.size === 0) {
        store.delete(route);
      }
    }
  }, CLEANUP_INTERVAL_MS);
  if (typeof cleanupTimer === 'object' && 'unref' in cleanupTimer) {
    cleanupTimer.unref();
  }
}

/**
 * Find the rate limit config for a given pathname.
 * More specific routes take precedence.
 */
function getConfig(pathname: string): RateLimitConfig {
  // Check most specific routes first — require exact match or prefix + '/'
  for (const [prefix, config] of Object.entries(ROUTE_LIMITS)) {
    if (prefix !== '/api/' && (pathname === prefix || pathname.startsWith(prefix + '/'))) {
      return config;
    }
  }
  // Fall back to generic API limit
  if (pathname.startsWith('/api/')) {
    return ROUTE_LIMITS['/api/'];
  }
  // Non-API routes: no limit
  return { max: Infinity, windowMs: 60_000 };
}

/**
 * Extract client IP from request headers.
 * Checks X-Forwarded-For, X-Real-IP, then falls back to '127.0.0.1'.
 */
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIP = request.headers.get('x-real-ip');
  if (realIP) return realIP;
  return '127.0.0.1';
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  retryAfterMs: number;
}

/**
 * Check rate limit for a request.
 * Returns whether the request is allowed and rate limit metadata.
 */
export function checkRateLimit(pathname: string, clientIP: string): RateLimitResult {
  startCleanup();

  const config = getConfig(pathname);
  if (config.max === Infinity) {
    return { allowed: true, remaining: Infinity, limit: Infinity, retryAfterMs: 0 };
  }

  // Normalize: strip query string and trailing slashes for consistent bucket keys
  const routeKey = pathname.split('?')[0].replace(/\/+$/, '') || '/';
  if (!store.has(routeKey)) {
    store.set(routeKey, new Map());
  }
  const ipMap = store.get(routeKey)!;

  if (!ipMap.has(clientIP)) {
    ipMap.set(clientIP, { timestamps: [] });
  }
  const entry = ipMap.get(clientIP)!;

  const now = Date.now();
  const windowStart = now - config.windowMs;

  // Remove expired timestamps
  entry.timestamps = entry.timestamps.filter(t => t > windowStart);

  if (entry.timestamps.length >= config.max) {
    // Rate limited
    const oldestInWindow = entry.timestamps[0];
    const retryAfterMs = oldestInWindow + config.windowMs - now;
    return {
      allowed: false,
      remaining: 0,
      limit: config.max,
      retryAfterMs: Math.max(0, retryAfterMs),
    };
  }

  // Allow and record
  entry.timestamps.push(now);
  return {
    allowed: true,
    remaining: config.max - entry.timestamps.length,
    limit: config.max,
    retryAfterMs: 0,
  };
}
