import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure, resolveProjectRole, READ_ROLES, WRITE_ROLES } from "../trpc";

export const strategyRouter = router({
  list: protectedProcedure
    .input(z.object({ projectId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const role = await resolveProjectRole(ctx.prisma, input.projectId, ctx.user.id);
      if (!role || !READ_ROLES.has(role)) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return ctx.prisma.strategyProfile.findMany({
        where: { projectId: input.projectId, status: 1 },
        include: {
          overrides: {
            include: { node: { select: { id: true, name: true } } },
          },
          _count: { select: { simulations: true } },
        },
        orderBy: { sortOrder: "asc" },
      });
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const profile = await ctx.prisma.strategyProfile.findUnique({
        where: { id: input.id },
        include: {
          project: { select: { id: true, userId: true } },
          overrides: {
            include: {
              node: { select: { id: true, name: true, type: true, unit: true } },
            },
          },
          _count: { select: { simulations: true } },
        },
      });
      if (!profile) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, profile.project.id, ctx.user.id);
      if (!role || !READ_ROLES.has(role)) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const { project: _project, ...result } = profile;
      return result;
    }),

  create: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid(),
        name: z.string(),
        description: z.string().nullable().optional(),
        color: z.string().nullable().optional(),
        icon: z.string().nullable().optional(),
        coverImage: z.string().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const role = await resolveProjectRole(ctx.prisma, input.projectId, ctx.user.id);
      if (!role) throw new TRPCError({ code: "NOT_FOUND" });
      if (!WRITE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      return ctx.prisma.strategyProfile.create({
        data: {
          projectId: input.projectId,
          name: input.name,
          description: input.description ?? null,
          color: input.color ?? null,
          icon: input.icon ?? null,
          coverImage: input.coverImage ?? null,
        },
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        name: z.string().optional(),
        description: z.string().nullable().optional(),
        narrative: z.string().nullable().optional(),
        color: z.string().nullable().optional(),
        icon: z.string().nullable().optional(),
        coverImage: z.string().nullable().optional(),
        overrides: z
          .array(
            z.object({
              nodeId: z.string().uuid(),
              changeType: z.enum(["absolute", "percentage", "override"]),
              changeValue: z.number(),
              rationale: z.string().optional(),
            })
          )
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, overrides, ...data } = input;

      const existing = await ctx.prisma.strategyProfile.findUnique({
        where: { id },
        include: { project: { select: { id: true } } },
      });
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      const role = await resolveProjectRole(ctx.prisma, existing.project.id, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      if (overrides !== undefined) {
        // Upsert overrides in a transaction
        return ctx.prisma.$transaction(async (tx) => {
          const profile = await tx.strategyProfile.update({
            where: { id },
            data,
          });

          // Replace all overrides: delete existing, create new
          await tx.strategyOverride.deleteMany({
            where: { strategyProfileId: id },
          });

          if (overrides.length > 0) {
            await tx.strategyOverride.createMany({
              data: overrides.map((o) => ({
                strategyProfileId: id,
                nodeId: o.nodeId,
                changeType: o.changeType,
                changeValue: o.changeValue,
                rationale: o.rationale ?? null,
              })),
            });
          }

          return profile;
        });
      }

      return ctx.prisma.strategyProfile.update({
        where: { id },
        data,
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.prisma.strategyProfile.findUnique({
        where: { id: input.id },
        include: { project: { select: { id: true } } },
      });
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      const role = await resolveProjectRole(ctx.prisma, existing.project.id, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      return ctx.prisma.strategyProfile.delete({
        where: { id: input.id },
      });
    }),
});
