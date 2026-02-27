import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure, resolveProjectRole, READ_ROLES, WRITE_ROLES } from "../trpc";
import { createNodeSchema, updateNodeSchema, nodeRoleSchema, computeNodeDiff } from "@ztris/shared";

export const nodeRouter = router({
  /**
   */
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const node = await ctx.prisma.node.findUnique({
        where: { id: input.id },
        include: { project: true, sceneries: { where: { status: 1 } } },
      });
      if (!node) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, node.projectId, ctx.user.id);
      if (!role || !READ_ROLES.has(role)) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return node;
    }),

  /**
   * 1. If no distribution_shape, set default Normal distribution
   * 2. Get project to inherit default_year, line_color, etc.
   * 3. Create node
   * 4. Calculate default value from unite (handle % suffix)
   * 5. For each project scenery:
   *    a. Build years object with default value
   *    b. Build dynamic_years for years after default_year (skip default_year itself)
   *    c. Create scenery
   * 6. Return node with sceneries
   */
  create: protectedProcedure
    .input(createNodeSchema)
    .mutation(async ({ ctx, input }) => {
      const role = await resolveProjectRole(ctx.prisma, input.projectId, ctx.user.id);
      if (!role) throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      if (!WRITE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      const project = await ctx.prisma.project.findUnique({
        where: { id: input.projectId },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }

      return ctx.prisma.$transaction(async (tx) => {
        let distributionShape = input.distributionShape;
        if (!distributionShape) {
          distributionShape = [{
            name: "Normal",
            min: "0",
            max: "0",
            stDev: "0",
            rate: "0",
            mean: "0",
            type: "static",
          }];
        }

        const node = await tx.node.create({
          data: {
            projectId: input.projectId,
            parentNodeId: input.parentNodeId ?? null,
            tier: input.tier,
            name: input.name,
            description: input.description ?? null,
            type: input.type,
            role: input.role ?? null,
            distributionShape: distributionShape as any,
            unit: input.unit ?? null,
            displayFormat: input.displayFormat ?? null,
            formula: (input.formula ?? null) as any,
            newFormula: (input.newFormula ?? null) as any,
            hiddenTable: input.hiddenTable,
            hiddenNode: input.hiddenNode,
            defaultYear: project.defaultYear,
            lineColor: project.lineColor,
            defaultGrowth: project.defaultGrowth,
            defaultGrowthPercentage: project.defaultGrowthPercentage,
            assumptionSource: input.assumptionSource ?? null,
            assumptionOwner: input.assumptionOwner ?? null,
            assumptionNotes: input.assumptionNotes ?? null,
            constraintMin: input.constraintMin ?? null,
            constraintMax: input.constraintMax ?? null,
            fitMethod: input.fitMethod ?? null,
            lastValidatedAt: input.lastValidatedAt ?? null,
            status: 1,
          },
        });

        let defaultValue: number = 0;
        if (input.unit) {
          if (input.unit.includes("%")) {
            defaultValue = parseInt(input.unit, 10) / 100;
          } else {
            defaultValue = parseFloat(input.unit) || 0;
          }
        }

        const sceneryNames = (project.sceneryNames as string[]) ?? [];
        const defaultYear = project.defaultYear ?? project.yearFrom;

        for (const sceneryName of sceneryNames) {
          const years: Record<string, number> = {};
          for (let y = project.yearFrom; y <= project.yearTo; y++) {
            years[String(y)] = defaultValue;
          }

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const dynamicYears: Array<{ year: number; formula: any[] }> = [];
          if (defaultYear) {
            let dyStart = defaultYear;
            while (dyStart <= project.yearTo) {
              if (dyStart === defaultYear) {
                dyStart++;
                continue;
              }
              dynamicYears.push({
                year: dyStart,
                formula: [],
              });
              dyStart++;
            }
          }

          await tx.scenery.create({
            data: {
              nodeId: node.id,
              name: sceneryName,
              years,
              dynamicYears: dynamicYears.length > 0 ? dynamicYears : undefined,
              status: 1,
            },
          });
        }

        return tx.node.findUnique({
          where: { id: node.id },
          include: { sceneries: true },
        });
      });
    }),

  /**
   * Uses conditional checks: if ($r->name) $n->name = $r->name;
   */
  update: protectedProcedure
    .input(updateNodeSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      const node = await ctx.prisma.node.findUnique({
        where: { id },
        include: { project: true },
      });
      if (!node) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, node.projectId, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const updateData: Record<string, unknown> = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.type !== undefined) updateData.type = data.type;
      if (data.distributionShape !== undefined) updateData.distributionShape = data.distributionShape;
      if (data.formula !== undefined) updateData.formula = data.formula;
      if (data.newFormula !== undefined) updateData.newFormula = data.newFormula;
      if (data.unit !== undefined) updateData.unit = data.unit;
      if (data.displayFormat !== undefined) updateData.displayFormat = data.displayFormat;
      if (data.status !== undefined) updateData.status = data.status ?? node.status;
      if (data.defaultYear !== undefined) updateData.defaultYear = data.defaultYear;
      if (data.lineColor !== undefined) updateData.lineColor = data.lineColor;
      if (data.defaultGrowth !== undefined) updateData.defaultGrowth = data.defaultGrowth;
      if (data.defaultGrowthPercentage !== undefined) updateData.defaultGrowthPercentage = data.defaultGrowthPercentage;
      if (data.hiddenTable !== undefined) updateData.hiddenTable = data.hiddenTable;
      if (data.hiddenNode !== undefined) updateData.hiddenNode = data.hiddenNode;
      if (data.assumptionSource !== undefined) updateData.assumptionSource = data.assumptionSource;
      if (data.assumptionOwner !== undefined) updateData.assumptionOwner = data.assumptionOwner;
      if (data.assumptionNotes !== undefined) updateData.assumptionNotes = data.assumptionNotes;
      if (data.constraintMin !== undefined) updateData.constraintMin = data.constraintMin;
      if (data.constraintMax !== undefined) updateData.constraintMax = data.constraintMax;
      if (data.fitMethod !== undefined) updateData.fitMethod = data.fitMethod;
      if (data.lastValidatedAt !== undefined) updateData.lastValidatedAt = data.lastValidatedAt;
      if (data.role !== undefined) updateData.role = data.role;

      // Compute field diffs for change log
      const diffs = computeNodeDiff(node as unknown as Record<string, unknown>, updateData);

      const updated = await ctx.prisma.node.update({
        where: { id },
        data: updateData,
        include: { sceneries: true },
      });

      // Write change log entries (fire-and-forget)
      if (diffs.length > 0) {
        ctx.prisma.changeLog.createMany({
          data: diffs.map((d) => ({
            projectId: node.projectId,
            userId: ctx.user.id,
            entityType: "node",
            entityId: id,
            action: "update",
            field: d.field,
            oldValue: d.oldValue as any,
            newValue: d.newValue as any,
          })),
        }).catch(() => {}); // fire-and-forget
      }

      return updated;
    }),

  /**
   * 1. Delete node and its sceneries
   * 2. Find orphan nodes (nodes with node_id pointing to non-existent parents)
   * 3. Recursively delete orphans and their sceneries
   * v2: Prisma ON DELETE CASCADE on parentNodeId handles child cascade
   *     ON DELETE CASCADE on nodeId in sceneries handles scenery cleanup
   */
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const node = await ctx.prisma.node.findUnique({
        where: { id: input.id },
        include: { project: true },
      });
      if (!node) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, node.projectId, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      // Delete node (Prisma cascade handles children + sceneries)
      await ctx.prisma.node.delete({ where: { id: input.id } });
      return { success: true };
    }),

  /**
   * 1. Update node unite
   * 2. For each scenery: count non-zero years
   * 3. If all years are zero (contador == 0), fill all years with new unite value
   */
  saveUnit: protectedProcedure
    .input(z.object({ id: z.string().uuid(), unit: z.string().nullable() }))
    .mutation(async ({ ctx, input }) => {
      const node = await ctx.prisma.node.findUnique({
        where: { id: input.id },
        include: { sceneries: true, project: true },
      });
      if (!node) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, node.projectId, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      return ctx.prisma.$transaction(async (tx) => {
        await tx.node.update({
          where: { id: input.id },
          data: { unit: input.unit },
        });

        for (const scenery of node.sceneries) {
          const years = (scenery.years as Record<string, number>) ?? {};

          let contador = 0;
          for (const key of Object.keys(years)) {
            if (years[key] !== 0 && years[key] != 0) {
              contador++;
            }
          }

          if (contador === 0 && input.unit) {
            const newYears: Record<string, number> = {};
            for (let y = node.project.yearFrom; y <= node.project.yearTo; y++) {
              newYears[String(y)] = parseFloat(input.unit) || 0;
            }
            await tx.scenery.update({
              where: { id: scenery.id },
              data: { years: newYears },
            });
          }
        }

        return { success: true };
      });
    }),

  /**
   */
  setHiddenTable: protectedProcedure
    .input(z.object({ ids: z.array(z.string().uuid()) }))
    .mutation(async ({ ctx, input }) => {
      for (const id of input.ids) {
        const node = await ctx.prisma.node.findUnique({
          where: { id },
          include: { project: true },
        });
        if (!node) continue;
        const role = await resolveProjectRole(ctx.prisma, node.projectId, ctx.user.id);
        if (role && WRITE_ROLES.has(role)) {
          await ctx.prisma.node.update({
            where: { id },
            data: { hiddenTable: !node.hiddenTable },
          });
        }
      }
      return { success: true };
    }),

  /**
   */
  setHiddenNode: protectedProcedure
    .input(z.object({ ids: z.array(z.string().uuid()) }))
    .mutation(async ({ ctx, input }) => {
      for (const id of input.ids) {
        const node = await ctx.prisma.node.findUnique({
          where: { id },
          include: { project: true },
        });
        if (!node) continue;
        const role = await resolveProjectRole(ctx.prisma, node.projectId, ctx.user.id);
        if (role && WRITE_ROLES.has(role)) {
          await ctx.prisma.node.update({
            where: { id },
            data: { hiddenNode: !node.hiddenNode },
          });
        }
      }
      return { success: true };
    }),
});
