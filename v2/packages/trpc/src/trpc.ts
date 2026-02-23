import { initTRPC, TRPCError } from "@trpc/server";
import { createLogger } from "@ztris/shared";
import type { Context } from "./context";

const log = createLogger("trpc");

const t = initTRPC.context<Context>().create();

// --- In-memory sliding-window rate limiter ---
interface RateBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateBucket>();

// Cleanup stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateLimitStore) {
    if (bucket.resetAt < now) rateLimitStore.delete(key);
  }
}, 5 * 60 * 1000).unref();

function checkRateLimit(key: string, maxRequests: number, windowMs: number) {
  const now = Date.now();
  const bucket = rateLimitStore.get(key);

  if (!bucket || bucket.resetAt < now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  bucket.count++;
  if (bucket.count > maxRequests) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Rate limit exceeded. Please try again later.",
    });
  }
}

// Auth endpoints: 5 req/min
const AUTH_PATHS = new Set(["auth.login", "auth.register", "auth.sendResetCode"]);

const rateLimit = t.middleware(async ({ path, type, ctx, next }) => {
  const userId = ctx.user?.id;
  const key = userId ? `user:${userId}:${path}` : `anon:${path}`;

  if (AUTH_PATHS.has(path)) {
    checkRateLimit(key, 5, 60_000);
  } else if (type === "mutation") {
    checkRateLimit(key, 30, 60_000);
  } else {
    checkRateLimit(key, 60, 60_000);
  }

  return next();
});

// Logging middleware: logs every tRPC call with duration at debug level
const logging = t.middleware(async ({ path, type, next }) => {
  const start = Date.now();
  const result = await next();
  const ms = Date.now() - start;
  if (result.ok) {
    log.debug(`${type} ${path}`, { ms });
  } else {
    log.error(`${type} ${path} failed`, { ms, code: result.error.code });
  }
  return result;
});

export const router = t.router;
export const publicProcedure = t.procedure.use(rateLimit).use(logging);
export const createCallerFactory = t.createCallerFactory;

const isAuthed = t.middleware(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

const isAdmin = t.middleware(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  if (!ctx.user.isAdmin) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

export const protectedProcedure = t.procedure.use(rateLimit).use(logging).use(isAuthed);
export const adminProcedure = t.procedure.use(rateLimit).use(logging).use(isAdmin);
