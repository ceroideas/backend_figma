import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Inline rate limiter for Edge middleware.
 * Mirrors the config from visx/chat/ai/security/rateLimiter.ts.
 */
interface RateBucket {
  timestamps: number[];
}

const LIMITS: Record<string, { max: number; windowMs: number }> = {
  "/api/auth": { max: 5, windowMs: 60_000 },
  "/api/chat": { max: 20, windowMs: 60_000 },
  "/api/threads": { max: 30, windowMs: 60_000 },
  "/api/": { max: 60, windowMs: 60_000 },
};

const store = new Map<string, Map<string, RateBucket>>();

function getLimit(pathname: string) {
  for (const [prefix, config] of Object.entries(LIMITS)) {
    if (prefix !== "/api/" && (pathname === prefix || pathname.startsWith(prefix + "/"))) {
      return config;
    }
  }
  return LIMITS["/api/"];
}

function check(pathname: string, ip: string) {
  const config = getLimit(pathname);
  const routeKey = pathname.split("?")[0].replace(/\/+$/, "") || "/";

  if (!store.has(routeKey)) store.set(routeKey, new Map());
  const ipMap = store.get(routeKey)!;
  if (!ipMap.has(ip)) ipMap.set(ip, { timestamps: [] });
  const entry = ipMap.get(ip)!;

  const now = Date.now();
  entry.timestamps = entry.timestamps.filter((t) => t > now - config.windowMs);

  if (entry.timestamps.length >= config.max) {
    const retryAfter = Math.ceil((entry.timestamps[0] + config.windowMs - now) / 1000);
    return { allowed: false, remaining: 0, limit: config.max, retryAfter };
  }

  entry.timestamps.push(now);
  return { allowed: true, remaining: config.max - entry.timestamps.length, limit: config.max, retryAfter: 0 };
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (!pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1";

  const result = check(pathname, ip);

  if (!result.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(result.retryAfter),
          "X-RateLimit-Limit": String(result.limit),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  const response = NextResponse.next();
  response.headers.set("X-RateLimit-Limit", String(result.limit));
  response.headers.set("X-RateLimit-Remaining", String(result.remaining));
  return response;
}

export const config = {
  matcher: "/api/:path*",
};
