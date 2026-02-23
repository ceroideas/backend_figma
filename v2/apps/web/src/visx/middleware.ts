// @ts-nocheck — Astro middleware, not used in Next.js app
/**
 * Astro middleware — security layer for all requests.
 *
 * Provides:
 *   - Security headers (X-Content-Type-Options, X-Frame-Options, etc.)
 *   - CORS enforcement for API routes (same-origin or ALLOWED_ORIGINS)
 *   - Rate limiting per IP (sliding window)
 *   - Request body size limits per route
 */

import { defineMiddleware } from 'astro:middleware';
import { checkRateLimit, getClientIP } from './chat/ai/security/rateLimiter';

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

function getEnv(key: string): string | undefined {
  try {
    return (import.meta.env?.[key] as string) ?? (globalThis as any).process?.env?.[key];
  } catch {
    return undefined;
  }
}

/** Allowed origins for CORS — comma-separated in env, or empty for same-origin only. */
function getAllowedOrigins(): string[] {
  const raw = getEnv('ALLOWED_ORIGINS');
  if (!raw) return [];
  return raw.split(',').map(s => s.trim()).filter(Boolean);
}

/** Body size limits per route prefix (bytes). */
const BODY_LIMITS: Record<string, number> = {
  '/api/chat': 2 * 1024 * 1024,        // 2 MB (messages can include data)
  '/api/form-submit': 100 * 1024,       // 100 KB
  '/api/': 512 * 1024,                  // 500 KB default for other API routes
};

function getBodyLimit(pathname: string): number {
  for (const [prefix, limit] of Object.entries(BODY_LIMITS)) {
    if (prefix !== '/api/' && pathname.startsWith(prefix)) return limit;
  }
  if (pathname.startsWith('/api/')) return BODY_LIMITS['/api/'];
  return Infinity;
}

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  const pathname = url.pathname;
  const isAPI = pathname.startsWith('/api/');

  // --- CORS for API routes ---
  if (isAPI) {
    const origin = request.headers.get('origin');
    const allowedOrigins = getAllowedOrigins();

    // Handle preflight
    if (request.method === 'OPTIONS') {
      const headers = new Headers();
      headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      headers.set('Access-Control-Max-Age', '86400');

      if (origin && (allowedOrigins.length === 0 || allowedOrigins.includes(origin))) {
        headers.set('Access-Control-Allow-Origin', origin);
      }

      return new Response(null, { status: 204, headers });
    }

    // For actual requests, check origin if ALLOWED_ORIGINS is configured
    if (origin && allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
      return new Response(JSON.stringify({ error: 'Origin not allowed' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  // --- Rate limiting for API routes ---
  if (isAPI) {
    const clientIP = getClientIP(request);
    const rateResult = checkRateLimit(pathname, clientIP);

    if (!rateResult.allowed) {
      const retryAfter = Math.ceil(rateResult.retryAfterMs / 1000);
      return new Response(JSON.stringify({ error: 'Too many requests' }), {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(retryAfter),
          'X-RateLimit-Limit': String(rateResult.limit),
          'X-RateLimit-Remaining': '0',
        },
      });
    }
  }

  // --- Body size limit check ---
  if (isAPI && (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH')) {
    const contentLength = request.headers.get('content-length');
    const limit = getBodyLimit(pathname);
    if (contentLength && parseInt(contentLength) > limit) {
      return new Response(JSON.stringify({ error: 'Request body too large' }), {
        status: 413,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  // --- Execute the route handler ---
  const response = await next();

  // --- Security headers on all responses ---
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // Basic CSP — allows inline styles (needed for chart rendering) but restricts other resources
  if (!response.headers.has('Content-Security-Policy')) {
    response.headers.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; frame-ancestors 'self'"
    );
  }

  // --- CORS header for API responses ---
  if (isAPI) {
    const origin = request.headers.get('origin');
    const allowedOrigins = getAllowedOrigins();
    if (origin && (allowedOrigins.length === 0 || allowedOrigins.includes(origin))) {
      response.headers.set('Access-Control-Allow-Origin', origin);
    }
  }

  return response;
});
