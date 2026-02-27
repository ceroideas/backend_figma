import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";

export const changelogRouter = router({
  /**
   * List change log entries for a project, optionally filtered by entity type.
   */
  list: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid(),
        entityType: z.string().optional(),
        limit: z.number().int().min(1).max(100).default(50),
        cursor: z.string().uuid().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.projectId, userId: ctx.user.id },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const entries = await ctx.prisma.changeLog.findMany({
        where: {
          projectId: input.projectId,
          ...(input.entityType ? { entityType: input.entityType } : {}),
          ...(input.cursor ? { createdAt: { lt: (await ctx.prisma.changeLog.findUnique({ where: { id: input.cursor } }))?.createdAt } } : {}),
        },
        orderBy: { createdAt: "desc" },
        take: input.limit + 1,
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      });

      let nextCursor: string | undefined;
      if (entries.length > input.limit) {
        const extra = entries.pop()!;
        nextCursor = extra.id;
      }

      return { entries, nextCursor };
    }),

  /**
   * Add a comment to the change log (manual annotation).
   */
  addComment: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid(),
        entityType: z.string(),
        entityId: z.string(),
        comment: z.string().min(1).max(1000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.projectId, userId: ctx.user.id },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.prisma.changeLog.create({
        data: {
          projectId: input.projectId,
          userId: ctx.user.id,
          entityType: input.entityType,
          entityId: input.entityId,
          action: "comment",
          comment: input.comment,
        },
      });
    }),
});
