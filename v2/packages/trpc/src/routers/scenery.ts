import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure, resolveProjectRole, READ_ROLES, WRITE_ROLES } from "../trpc";
import {
  createScenerySchema,
  updateScenerySchema,
  saveSceneryNoPropagationSchema,
} from "@ztris/shared";

export const sceneryRouter = router({
  /**
   */
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const scenery = await ctx.prisma.scenery.findUnique({
        where: { id: input.id },
        include: { node: { include: { project: true } } },
      });
      if (!scenery) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, scenery.node.projectId, ctx.user.id);
      if (!role || !READ_ROLES.has(role)) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return scenery;
    }),

  /**
   * 1. Find node and its project
   * 2. Check if scenery name already in project.sceneries, add if not
   * 3. For ALL nodes in project (not filtered by type):
   *    a. Check if node already has scenery with this name
   *    b. If count == 0, create scenery:
   *       - For the originating node: use provided years
   *       - For other nodes: use unit value as default for all years
   *    c. Build dynamic_years template (years after default_year, skip default_year)
   *    d. Try to find existing scenery first (upsert behavior)
   */
  create: protectedProcedure
    .input(createScenerySchema)
    .mutation(async ({ ctx, input }) => {
      const node = await ctx.prisma.node.findUnique({
        where: { id: input.nodeId },
        include: { project: true },
      });
      if (!node) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Node not found" });
      }
      const role = await resolveProjectRole(ctx.prisma, node.projectId, ctx.user.id);
      if (!role) throw new TRPCError({ code: "NOT_FOUND" });
      if (!WRITE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      const project = node.project;

      return ctx.prisma.$transaction(async (tx) => {
        const currentNames = (project.sceneryNames as string[]) ?? [];
        let nameAlreadyExists = false;
        for (const sc of currentNames) {
          if (sc === input.name) nameAlreadyExists = true;
        }
        if (!nameAlreadyExists) {
          const updatedNames = [...currentNames, input.name];
          await tx.project.update({
            where: { id: project.id },
            data: { sceneryNames: updatedNames },
          });
        }

        const allNodes = await tx.node.findMany({
          where: { projectId: project.id },
        });

        let createdScenery = null;

        for (const n of allNodes) {
          const existingCount = await tx.scenery.count({
            where: { nodeId: n.id, name: input.name },
          });

          if (existingCount === 0) {
            // Build default years
            const years: Record<string, number> = {};
            const defaultValue = n.unit ? parseFloat(n.unit) || 0 : 0;

            for (let y = project.yearFrom; y <= project.yearTo; y++) {
              years[String(y)] = defaultValue;
            }

            // Build dynamic_years (years after default_year, skip default_year itself)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const dynamicYears: Array<{ year: number; formula: any[] }> = [];
            const defaultYear = project.defaultYear ?? project.yearFrom;
            let dyStart = defaultYear;
            while (dyStart <= project.yearTo) {
              if (dyStart === defaultYear) {
                dyStart++;
                continue;
              }
              dynamicYears.push({ year: dyStart, formula: [] });
              dyStart++;
            }

            let s = await tx.scenery.findFirst({
              where: { name: input.name, nodeId: n.id },
            });

            if (!s) {
              s = await tx.scenery.create({
                data: {
                  nodeId: n.id,
                  name: input.name,
                  years: n.id === input.nodeId ? input.years : years,
                  dynamicYears: dynamicYears.length > 0 ? dynamicYears : undefined,
                  status: 1,
                },
              });
            } else {
              await tx.scenery.update({
                where: { id: s.id },
                data: {
                  name: input.name,
                  years: n.id === input.nodeId ? input.years : years,
                  dynamicYears: dynamicYears.length > 0 ? dynamicYears : undefined,
                  status: 1,
                },
              });
            }

            if (n.id === input.nodeId) {
              createdScenery = s;
            }
          }
        }

        return createdScenery;
      });
    }),

  /**
   * 1. Takes data[0] (first item) as the reference
   * 2. Find node and project
   * 3. Add scenery name to project.sceneries if not present
   * 4. For VARIABLE (type=2) nodes: create scenery with default (unit) values if doesn't exist
   * 5. For CONSTANT nodes in request.data: create scenery with provided years if doesn't exist
   */
  createNoPropagation: protectedProcedure
    .input(saveSceneryNoPropagationSchema)
    .mutation(async ({ ctx, input }) => {
      if (input.data.length === 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "No data provided" });
      }

      const firstItem = input.data[0];

      const node = await ctx.prisma.node.findUnique({
        where: { id: firstItem.nodeId },
        include: { project: true },
      });
      if (!node) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, node.projectId, ctx.user.id);
      if (!role) throw new TRPCError({ code: "NOT_FOUND" });
      if (!WRITE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      const project = node.project;

      return ctx.prisma.$transaction(async (tx) => {
        const currentNames = (project.sceneryNames as string[]) ?? [];
        let nameExists = false;
        for (const sc of currentNames) {
          if (sc === firstItem.name) nameExists = true;
        }
        if (!nameExists) {
          const updatedNames = [...currentNames, firstItem.name];
          await tx.project.update({
            where: { id: project.id },
            data: { sceneryNames: updatedNames },
          });
        }

        const variableNodes = await tx.node.findMany({
          where: { projectId: project.id, type: "VARIABLE" },
        });

        for (const n of variableNodes) {
          const existingCount = await tx.scenery.count({
            where: { nodeId: n.id, name: firstItem.name },
          });

          if (existingCount === 0) {
            const years: Record<string, number> = {};
            const defaultValue = n.unit ? parseFloat(n.unit) || 0 : 0;

            for (let y = project.yearFrom; y <= project.yearTo; y++) {
              years[String(y)] = defaultValue;
            }

            await tx.scenery.create({
              data: {
                nodeId: n.id,
                name: firstItem.name,
                years,
                status: 1,
              },
            });
          }
        }

        for (const dataItem of input.data) {
          const existingCount = await tx.scenery.count({
            where: { nodeId: dataItem.nodeId, name: dataItem.name },
          });

          if (existingCount === 0) {
            await tx.scenery.create({
              data: {
                nodeId: dataItem.nodeId,
                name: dataItem.name,
                years: dataItem.years,
                status: 1,
              },
            });
          }
        }

        return { success: true };
      });
    }),

  /**
   * $s->years = $r->years;
   * $s->dynamic_years = isset($r->dynamic_years) ? $r->dynamic_years : $s->dynamic_years;
   * $s->status = isset($r->status) ? $r->status : $s->status;
   */
  update: protectedProcedure
    .input(updateScenerySchema)
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      const scenery = await ctx.prisma.scenery.findUnique({
        where: { id },
        include: { node: { include: { project: true } } },
      });
      if (!scenery) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, scenery.node.projectId, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const updateData: Record<string, unknown> = {};
      if (data.years !== undefined) updateData.years = data.years;
      if (data.dynamicYears !== undefined) updateData.dynamicYears = data.dynamicYears;
      if (data.status !== undefined) updateData.status = data.status;

      return ctx.prisma.scenery.update({
        where: { id },
        data: updateData,
      });
    }),
});
