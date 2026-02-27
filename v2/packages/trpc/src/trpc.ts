import { initTRPC, TRPCError } from "@trpc/server";
import { createLogger } from "@ztris/shared";
import type { PrismaClient } from "@ztris/db";
import type { Context } from "./context";

const log = createLogger("trpc");

const t = initTRPC.context<Context>().create();

// --- Role-based project authorization ---
export type ProjectRoleName = "OWNER" | "BUILDER" | "VALIDATOR" | "VIEWER";

export async function resolveProjectRole(
  prisma: PrismaClient,
  projectId: string,
  userId: string
): Promise<ProjectRoleName | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { userId: true },
  });
  if (!project) return null;
  if (project.userId === userId) return "OWNER";
  const member = await prisma.projectMember.findFirst({
    where: { projectId, userId },
    select: { role: true },
  });
  return (member?.role as ProjectRoleName) ?? null;
}

export const READ_ROLES = new Set<ProjectRoleName>(["OWNER", "BUILDER", "VALIDATOR", "VIEWER"]);
export const WRITE_ROLES = new Set<ProjectRoleName>(["OWNER", "BUILDER"]);
export const SIMULATE_ROLES = new Set<ProjectRoleName>(["OWNER", "BUILDER", "VALIDATOR"]);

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
export const publicProcedure = t.procedure.use(logging);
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

export const protectedProcedure = t.procedure.use(logging).use(isAuthed);
export const adminProcedure = t.procedure.use(logging).use(isAdmin);
