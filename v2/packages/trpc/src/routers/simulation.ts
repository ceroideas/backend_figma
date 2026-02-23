import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { runSimulationSchema, updateSimulationSchema } from "@ztris/shared";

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
    .input(z.object({ projectId: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.projectId, userId: ctx.user.id },
      });
      if (!project) {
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
          status: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { id: "desc" },
      });
    }),

  /**
   *       ->select('id','project_id','name','description','steps','color','nodes','simulation','operation_data')
   *       ->first()->makeHidden(['samples']);
   */
  getById: protectedProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const simulation = await ctx.prisma.simulation.findUnique({
        where: { id: input.id },
        include: { project: true },
      });
      if (!simulation || simulation.project.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      const { project: _project, samples: _samples, ...result } = simulation;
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
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.projectId, userId: ctx.user.id },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const simulation = await ctx.prisma.simulation.create({
        data: {
          projectId: input.projectId,
          name: input.name ?? null,
          description: input.description ?? null,
          steps: input.steps ?? null,
          color: input.color ?? null,
          nodes: (input.nodes ?? input.nodeIds ?? null) as any,
          samples: input.samples ?? undefined,
          csvData: (input.csvData ?? null) as any,
          status: "idle",
        },
      });

      // In v2, we store the base64 data directly in chartImage field
      if (input.simulation) {
        await ctx.prisma.simulation.update({
          where: { id: simulation.id },
          data: {
            chartImage: input.simulation,
          },
        });
      }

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
        include: { project: true },
      });
      if (!existing || existing.project.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND" });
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
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const simulation = await ctx.prisma.simulation.findUnique({
        where: { id: input.id },
        include: { project: true },
      });
      if (!simulation || simulation.project.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      await ctx.prisma.simulation.delete({ where: { id: input.id } });
      return { success: true };
    }),
});
