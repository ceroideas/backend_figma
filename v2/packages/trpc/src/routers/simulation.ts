import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import { router, protectedProcedure, resolveProjectRole, READ_ROLES, WRITE_ROLES, SIMULATE_ROLES } from "../trpc";
import { runSimulationSchema, updateSimulationSchema, generateSlug } from "@ztris/shared";

/**
 * Computes percentiles [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] from samples
 */
function simulationChart(samples: number[]): number[] {
  if (!samples || samples.length === 0) {
    return [];
  }

  const sorted = [...samples].sort((a, b) => a - b);

  const percentiles = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const values: number[] = [];

  for (const percentil of percentiles) {
    const index = Math.floor((percentil / 100) * (sorted.length - 1));
    values.push(sorted[index]);
  }

  return values;
}

export const simulationRouter = router({
  /**
   *       ->select('id', 'project_id', 'name', 'description', 'steps', 'color', 'nodes', 'simulation')
   *       ->get();
   */
  list: protectedProcedure
    .input(z.object({ projectId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const role = await resolveProjectRole(ctx.prisma, input.projectId, ctx.user.id);
      if (!role || !READ_ROLES.has(role)) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return ctx.prisma.simulation.findMany({
        where: { projectId: input.projectId },
        select: {
          id: true,
          projectId: true,
          name: true,
          description: true,
          steps: true,
          color: true,
          nodes: true,
          chartImage: true,
          operationData: true,
          executionTime: true,
          sceneryName: true,
          year: true,
          status: true,
          strategyProfileId: true,
          strategyProfile: { select: { id: true, name: true, color: true } },
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "desc" },
      });
    }),

  /**
   *       ->select('id','project_id','name','description','steps','color','nodes','simulation','operation_data')
   *       ->first()->makeHidden(['samples']);
   */
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const simulation = await ctx.prisma.simulation.findUnique({
        where: { id: input.id },
        include: { project: { select: { id: true, userId: true } } },
      });
      if (!simulation) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, simulation.project.id, ctx.user.id);
      if (!role || !READ_ROLES.has(role)) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const { project: _project, ...result } = simulation;
      return result;
    }),

  /**
   */
  getBySlug: protectedProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const simulation = await ctx.prisma.simulation.findFirst({
        where: { slug: input.slug },
        include: { project: { select: { id: true, userId: true } } },
      });
      if (!simulation) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, simulation.project.id, ctx.user.id);
      if (!role || !READ_ROLES.has(role)) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const { project: _project, ...result } = simulation;
      return result;
    }),

  /**
   * 1. Create simulation with all fields (project_id, name, description, steps, color, nodes, samples, csvData)
   * 2. Handle base64 chart image: decode, save to /simulations/simulation-{id}.jpg
   * 3. Save image filename to simulation.simulation field
   * The server just stores the data.
   */
  create: protectedProcedure
    .input(runSimulationSchema)
    .mutation(async ({ ctx, input }) => {
      const role = await resolveProjectRole(ctx.prisma, input.projectId, ctx.user.id);
      if (!role) throw new TRPCError({ code: "NOT_FOUND" });
      if (!SIMULATE_ROLES.has(role)) throw new TRPCError({ code: "FORBIDDEN" });

      const id = randomUUID();
      const slug = generateSlug(input.name || "sim", id);

      // Compute operationData upfront if samples provided
      const operationData = input.samples ? simulationChart(input.samples) : undefined;

      const simulation = await ctx.prisma.simulation.create({
        data: {
          id,
          slug,
          projectId: input.projectId,
          name: input.name ?? null,
          description: input.description ?? null,
          steps: input.steps ?? null,
          color: input.color ?? null,
          nodes: (input.nodes ?? input.nodeIds ?? null) as any,
          samples: input.samples ?? undefined,
          csvData: (input.csvData ?? null) as any,
          sceneryName: input.sceneryName ?? null,
          year: input.year ?? null,
          strategyProfileId: input.strategyProfileId ?? null,
          modelSnapshot: ({
            ...(input.modelSnapshot as any ?? {}),
            ...(input.sampling ? { sampling: input.sampling } : {}),
            ...(input.autoStop ? { autoStop: input.autoStop } : {}),
            ...(input.strategyOverrides ? { strategyOverrides: input.strategyOverrides } : {}),
            ...(input.seed ? { seed: input.seed } : {}),
          }) as any,
          chartImage: input.simulation ?? null,
          operationData: operationData ?? undefined,
          status: "idle",
        },
      });

      return simulation;
    }),

  /**
   * 1. Update fields (name, description, steps, color, nodes, samples, csvData)
   * 2. Compute operation_data (percentiles) from samples: $this->simulationChart($r->samples ?: $s->samples)
   * 3. Handle base64 chart image if provided
   */
  update: protectedProcedure
    .input(updateSimulationSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      const existing = await ctx.prisma.simulation.findUnique({
        where: { id },
        include: { project: { select: { id: true, userId: true } } },
      });
      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, existing.project.id, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      // $s->operation_data = $this->simulationChart($r->samples ? $r->samples : $s->samples);
      const samplesToUse = data.samples ?? (existing.samples as number[] | null) ?? [];
      const operationData = simulationChart(samplesToUse);

      const updateData: Record<string, unknown> = {};
      if (data.name !== undefined) updateData.name = data.name ?? existing.name;
      if (data.description !== undefined) updateData.description = data.description ?? existing.description;
      if (data.color !== undefined) updateData.color = data.color ?? existing.color;
      if (data.nodes !== undefined) updateData.nodes = data.nodes ?? existing.nodes;
      if (data.samples !== undefined) updateData.samples = data.samples ?? existing.samples;
      if (data.csvData !== undefined) updateData.csvData = data.csvData ?? existing.csvData;
      if (data.sceneryName !== undefined) updateData.sceneryName = data.sceneryName;
      if (data.year !== undefined) updateData.year = data.year;
      if (data.modelSnapshot !== undefined) updateData.modelSnapshot = data.modelSnapshot as any;
      updateData.operationData = operationData;

      if (data.simulation) {
        updateData.chartImage = data.simulation;
      } else if (data.chartImage) {
        updateData.chartImage = data.chartImage;
      }

      return ctx.prisma.simulation.update({
        where: { id },
        data: updateData,
      });
    }),

  /**
   */
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const simulation = await ctx.prisma.simulation.findUnique({
        where: { id: input.id },
        include: { project: { select: { id: true, userId: true } } },
      });
      if (!simulation) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const role = await resolveProjectRole(ctx.prisma, simulation.project.id, ctx.user.id);
      if (!role || !WRITE_ROLES.has(role)) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      await ctx.prisma.simulation.delete({ where: { id: input.id } });
      return { success: true };
    }),
});
