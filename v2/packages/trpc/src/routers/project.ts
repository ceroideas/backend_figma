import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import {
  createProjectSchema,
  updateProjectSchema,
  updateAllProjectSchema,
  savePositionSchema,
  saveZoomSchema,
} from "@ztris/shared";

export const projectRouter = router({
  /**
   */
  list: protectedProcedure.query(async ({ ctx }) => {
    return ctx.prisma.project.findMany({
      where: { userId: ctx.user.id },
      orderBy: { createdAt: "desc" },
    });
  }),

  /**
   */
  getById: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.id, userId: ctx.user.id },
        include: {
          nodes: {
            where: { status: 1 },
            include: {
              sceneries: { where: { status: 1 } },
            },
            orderBy: { id: "asc" },
          },
        },
      });

      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      }

      const years: number[] = [];
      for (let y = project.yearFrom; y <= project.yearTo; y++) {
        years.push(y);
      }

      return { ...project, years };
    }),

  /**
   *   default_growth, default_growth_percentage, status=1
   */
  create: protectedProcedure
    .input(createProjectSchema)
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.create({
        data: {
          userId: ctx.user.id,
          name: input.name,
          yearFrom: input.yearFrom,
          yearTo: input.yearTo,
          sceneryNames: input.sceneryNames,
          defaultYear: input.defaultYear ?? input.yearFrom,
          lineColor: input.lineColor ?? null,
          defaultGrowth: input.defaultGrowth ?? null,
          defaultGrowthPercentage: input.defaultGrowthPercentage ?? null,
          status: 1,
        },
      });

      return project;
    }),

  /**
   * - Handles base64 thumb image (saves to /projects/thumb-{id}.jpg)
   * - Updates default_year, line_color, default_growth, default_growth_percentage
   * - Only updates fields that are present in request
   */
  update: protectedProcedure
    .input(updateProjectSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, thumb, ...data } = input;

      const project = await ctx.prisma.project.findFirst({
        where: { id, userId: ctx.user.id },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      let thumbName = project.thumb;
      if (thumb) {
        //     $exploded = explode(',', $base64_image);
        //     $decoded_image = base64_decode($exploded[1]);
        //     $name = 'thumb-' . $p->id . '.jpg';
        // In v2, we store the base64 directly or upload to S3
        // For now store as-is (the frontend can use it as a data URI)
        thumbName = thumb;
      }

      const updateData: Record<string, unknown> = {};
      if (thumb) updateData.thumb = thumbName;
      if (data.defaultYear !== undefined) updateData.defaultYear = data.defaultYear;
      if (data.lineColor !== undefined) updateData.lineColor = data.lineColor;
      if (data.defaultGrowth !== undefined) updateData.defaultGrowth = data.defaultGrowth;
      if (data.defaultGrowthPercentage !== undefined) updateData.defaultGrowthPercentage = data.defaultGrowthPercentage;
      if (data.name !== undefined) {
        updateData.name = data.name;
        if (data.name) {
          updateData.slug = generateSlug(data.name, id);
        }
      }
      if (data.yearFrom !== undefined) updateData.yearFrom = data.yearFrom;
      if (data.yearTo !== undefined) updateData.yearTo = data.yearTo;
      if (data.sceneryNames !== undefined) updateData.sceneryNames = data.sceneryNames;
      if (data.status !== undefined) updateData.status = data.status;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.coverPrompt !== undefined) updateData.coverPrompt = data.coverPrompt;
      if (data.coverStyle !== undefined) updateData.coverStyle = data.coverStyle;
      if (data.nodeColorVariable !== undefined) updateData.nodeColorVariable = data.nodeColorVariable;
      if (data.nodeColorMain !== undefined) updateData.nodeColorMain = data.nodeColorMain;
      if (data.nodeColorConstant !== undefined) updateData.nodeColorConstant = data.nodeColorConstant;

      return ctx.prisma.project.update({
        where: { id },
        data: updateData,
      });
    }),

  /**
   * 1. For each node in project, get its sceneries
   * 2. For each sceneries_data entry:
   *    - If scen[sceneries_data.id] exists: update name, adjust years for new range
   *    - If not: delete old scen[key], create new scenery with default years
   * 3. Update project fields
   */
  updateAll: protectedProcedure
    .input(updateAllProjectSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, sceneriesData, sceneries: sceneryNames, ...updates } = input;

      const project = await ctx.prisma.project.findFirst({
        where: { id, userId: ctx.user.id },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.prisma.$transaction(async (tx) => {
        const newYearFrom = updates.yearFrom ?? project.yearFrom;
        const newYearTo = updates.yearTo ?? project.yearTo;

        const nodes = await tx.node.findMany({
          where: { projectId: project.id },
          include: { sceneries: true },
        });

        for (const node of nodes) {
          const nodeSceneries = node.sceneries;
          const defaultValue = node.unit ? parseFloat(node.unit) || 0 : 0;

          if (sceneriesData) {
            for (let key = 0; key < sceneriesData.length; key++) {
              const sceneryData = sceneriesData[key];
              const years: Record<string, number> = {};

              if (nodeSceneries[sceneryData.id]) {
                const existingScenery = nodeSceneries[sceneryData.id];
                const existingYears = (existingScenery.years as Record<string, number>) ?? {};

                for (let y = newYearFrom; y <= newYearTo; y++) {
                  years[String(y)] = existingYears[String(y)] ?? defaultValue;
                }

                await tx.scenery.update({
                  where: { id: existingScenery.id },
                  data: {
                    name: sceneryData.name,
                    years,
                  },
                });
              } else {
                if (nodeSceneries[key]) {
                  await tx.scenery.delete({
                    where: { id: nodeSceneries[key].id },
                  });
                }

                const newYears: Record<string, number> = {};
                for (let y = newYearFrom; y <= newYearTo; y++) {
                  newYears[String(y)] = defaultValue;
                }

                await tx.scenery.create({
                  data: {
                    nodeId: node.id,
                    name: sceneryData.name,
                    years: newYears,
                  },
                });
              }
            }
          }
        }

        // Update project fields
        const updateData: Record<string, unknown> = {};
        if (updates.name !== undefined) updateData.name = updates.name;
        if (updates.yearFrom !== undefined) updateData.yearFrom = updates.yearFrom;
        if (updates.yearTo !== undefined) updateData.yearTo = updates.yearTo;
        if (sceneryNames !== undefined) updateData.sceneryNames = sceneryNames;
        if (updates.status !== undefined) updateData.status = updates.status;
        if (updates.defaultYear !== undefined) updateData.defaultYear = updates.defaultYear;
        if (updates.lineColor !== undefined) updateData.lineColor = updates.lineColor;
        if (updates.defaultGrowth !== undefined) updateData.defaultGrowth = updates.defaultGrowth;
        if (updates.defaultGrowthPercentage !== undefined) updateData.defaultGrowthPercentage = updates.defaultGrowthPercentage;
        if (updates.description !== undefined) updateData.description = updates.description;
        if (updates.coverPrompt !== undefined) updateData.coverPrompt = updates.coverPrompt;
        if (updates.coverStyle !== undefined) updateData.coverStyle = updates.coverStyle;
        if (updates.nodeColorVariable !== undefined) updateData.nodeColorVariable = updates.nodeColorVariable;
        if (updates.nodeColorMain !== undefined) updateData.nodeColorMain = updates.nodeColorMain;
        if (updates.nodeColorConstant !== undefined) updateData.nodeColorConstant = updates.nodeColorConstant;

        return tx.project.update({
          where: { id },
          data: updateData,
        });
      });
    }),

  /**
   * - Delete project
   * - Delete all nodes for project
   * - Delete all sceneries for each node
   * v2: Prisma ON DELETE CASCADE handles this
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.id, userId: ctx.user.id },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      await ctx.prisma.project.delete({ where: { id: input.id } });
      return { success: true };
    }),

  /**
   */
  savePosition: protectedProcedure
    .input(savePositionSchema)
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.id, userId: ctx.user.id },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return ctx.prisma.project.update({
        where: { id: input.id },
        data: { position: input.position },
      });
    }),

  /**
   */
  saveZoom: protectedProcedure
    .input(saveZoomSchema)
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.id, userId: ctx.user.id },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return ctx.prisma.project.update({
        where: { id: input.id },
        data: { zoom: input.zoom },
      });
    }),

  /**
   */
  updateThumb: protectedProcedure
    .input(z.object({
      id: z.number().int(),
      thumb: z.string().max(2_800_000, "Thumbnail too large (max ~2MB)").refine(
        (s) => s.startsWith("data:image/"),
        "Thumbnail must be a data:image/ URI"
      ),
    }))
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.id, userId: ctx.user.id },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return ctx.prisma.project.update({
        where: { id: input.id },
        data: { thumb: input.thumb },
      });
    }),

  /**
   * - Takes a JSON file upload
   * - Updates the existing project with the file data
   * - Updates each node by ID if it exists
   */
  import: protectedProcedure
    .input(
      z.object({
        id: z.number().int(),
        data: z.object({
          user_id: z.number().int().optional(),
          thumb: z.string().nullable().optional(),
          name: z.string(),
          year_from: z.number().int(),
          year_to: z.number().int(),
          sceneries: z.array(z.string()),
          default_year: z.number().int().nullable().optional(),
          line_color: z.string().nullable().optional(),
          default_growth: z.number().int().nullable().optional(),
          default_growth_percentage: z.number().nullable().optional(),
          status: z.number().int().optional(),
          nodes: z.array(z.record(z.string(), z.unknown())),
        }),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, data } = input;

      const project = await ctx.prisma.project.findFirst({
        where: { id, userId: ctx.user.id },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.prisma.$transaction(async (tx) => {
        await tx.project.update({
          where: { id },
          data: {
            thumb: data.thumb ?? project.thumb,
            name: data.name,
            yearFrom: data.year_from,
            yearTo: data.year_to,
            sceneryNames: data.sceneries,
            defaultYear: data.default_year ?? project.defaultYear,
            lineColor: data.line_color ?? project.lineColor,
            defaultGrowth: data.default_growth ?? project.defaultGrowth,
            defaultGrowthPercentage: data.default_growth_percentage ?? project.defaultGrowthPercentage,
            status: data.status ?? project.status,
          },
        });

        for (const value of data.nodes) {
          const v = value as Record<string, any>;
          const existingNode = await tx.node.findUnique({
            where: { id: v.id },
          });
          if (existingNode) {
            await tx.node.update({
              where: { id: v.id },
              data: {
                projectId: v.project_id ?? v.projectId,
                parentNodeId: v.node_id ?? v.parentNodeId ?? null,
                tier: v.tier,
                name: v.name,
                description: v.description,
                type: v.type === 1 || v.type === "CONSTANT" ? "CONSTANT" : "VARIABLE",
                distributionShape: v.distribution_shape ?? v.distributionShape,
                unit: v.unite ?? v.unit,
                formula: v.formula,
                newFormula: v.new_formula ?? v.newFormula,
                defaultYear: v.default_year ?? v.defaultYear,
                lineColor: v.line_color ?? v.lineColor,
                defaultGrowth: v.default_growth ?? v.defaultGrowth,
                defaultGrowthPercentage: v.default_growth_percentage ?? v.defaultGrowthPercentage,
                status: v.status ?? 1,
              },
            });
          }
        }

        return {
          message: "Archivo JSON cargado correctamente",
          data,
        };
      });
    }),

  /**
   * Export project data as JSON.
   */
  export: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.id, userId: ctx.user.id },
        include: {
          nodes: {
            include: { sceneries: true },
          },
        },
      });

      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return {
        name: project.name,
        year_from: project.yearFrom,
        year_to: project.yearTo,
        sceneries: project.sceneryNames,
        default_year: project.defaultYear,
        line_color: project.lineColor,
        default_growth: project.defaultGrowth,
        default_growth_percentage: project.defaultGrowthPercentage,
        status: project.status,
        nodes: project.nodes.map((node) => ({
          id: node.id,
          project_id: node.projectId,
          node_id: node.parentNodeId,
          tier: node.tier,
          name: node.name,
          description: node.description,
          type: node.type,
          distribution_shape: node.distributionShape,
          unite: node.unit,
          formula: node.formula,
          new_formula: node.newFormula,
          default_year: node.defaultYear,
          line_color: node.lineColor,
          default_growth: node.defaultGrowth,
          default_growth_percentage: node.defaultGrowthPercentage,
          status: node.status,
          sceneries: node.sceneries.map((s) => ({
            id: s.id,
            node_id: s.nodeId,
            name: s.name,
            years: s.years,
            dynamic_years: s.dynamicYears,
            status: s.status,
          })),
        })),
      };
    }),
});
