import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, protectedProcedure, resolveProjectRole, READ_ROLES, WRITE_ROLES } from "../trpc";

export const subsystemRouter = router({
  list: protectedProcedure
    .input(z.object({ projectId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const role = await resolveProjectRole(ctx.prisma, input.projectId, ctx.user.id);
      if (!role || !READ_ROLES.has(role)) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return ctx.prisma.subsystem.findMany({
        where: { projectId: input.projectId },
        orderBy: { sortOrder: "asc" },
        include: {
          _count: { select: { nodes: true } },
          coreNode: { select: { id: true, name: true } },
        },
      });
    }),

  create: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid(),
        name: z.string(),
        description: z.string().optional(),
        color: z.string(),
        sortOrder: z.number().int().optional(),
        behavior: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const role = await resolveProjectRole(ctx.prisma, input.projectId, ctx.user.id);
      if (!role) throw new TRPCError({ code: "NOT_FOUND" });
      if (!WRITE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      const data: Record<string, unknown> = {
        projectId: input.projectId,
        name: input.name,
        color: input.color,
        sortOrder: input.sortOrder ?? 0,
      };
      if (input.description !== undefined) data.description = input.description;
      if (input.behavior !== undefined) data.behavior = input.behavior;

      return ctx.prisma.subsystem.create({ data: data as any });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        name: z.string().optional(),
        description: z.string().optional(),
        color: z.string().optional(),
        sortOrder: z.number().int().optional(),
        behavior: z.string().optional(),
        coreNodeId: z.string().uuid().nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...rest } = input;
      const subsystem = await ctx.prisma.subsystem.findUnique({
        where: { id },
        select: { projectId: true },
      });
      if (!subsystem) throw new TRPCError({ code: "NOT_FOUND" });
      const role = await resolveProjectRole(ctx.prisma, subsystem.projectId, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      // Only include fields that were actually provided
      const data: Record<string, unknown> = {};
      if (rest.name !== undefined) data.name = rest.name;
      if (rest.description !== undefined) data.description = rest.description;
      if (rest.color !== undefined) data.color = rest.color;
      if (rest.sortOrder !== undefined) data.sortOrder = rest.sortOrder;
      if (rest.behavior !== undefined) data.behavior = rest.behavior;
      if (rest.coreNodeId !== undefined) data.coreNodeId = rest.coreNodeId;

      return ctx.prisma.subsystem.update({
        where: { id },
        data: data as any,
      });
    }),

  setCoreNode: protectedProcedure
    .input(
      z.object({
        subsystemId: z.string().uuid(),
        nodeId: z.string().uuid().nullable(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const subsystem = await ctx.prisma.subsystem.findUnique({
        where: { id: input.subsystemId },
        select: { projectId: true },
      });
      if (!subsystem) throw new TRPCError({ code: "NOT_FOUND" });
      const role = await resolveProjectRole(ctx.prisma, subsystem.projectId, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      return ctx.prisma.subsystem.update({
        where: { id: input.subsystemId },
        data: { coreNodeId: input.nodeId },
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const subsystem = await ctx.prisma.subsystem.findUnique({
        where: { id: input.id },
        select: { projectId: true },
      });
      if (!subsystem) throw new TRPCError({ code: "NOT_FOUND" });
      const role = await resolveProjectRole(ctx.prisma, subsystem.projectId, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      return ctx.prisma.subsystem.delete({
        where: { id: input.id },
      });
    }),
});
