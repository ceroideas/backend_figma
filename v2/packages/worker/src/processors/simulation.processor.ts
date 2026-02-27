import type { Job } from "bullmq";
import { prisma } from "@ztris/db";
import { runSimulation, runSimulationAdvanced, typedNodes, toProjectData, computeModelHash } from "@ztris/shared";
import type { SamplingConfig, AutoStopConfig, StrategyOverrideEntry } from "@ztris/shared";

interface SimulationJobData {
  simulationId: string;
  projectId: string;
  steps: number;
  nodeIds: string[];
  sceneryName: string;
  year: string;
  sampling?: SamplingConfig;
  autoStop?: AutoStopConfig;
  strategyProfileId?: string;
}

export async function processSimulation(job: Job<SimulationJobData>) {
  const { simulationId, projectId, steps, nodeIds, sceneryName, year, sampling, autoStop, strategyProfileId } = job.data;

  try {
    // Update simulation status
    await prisma.simulation.update({
      where: { id: simulationId },
      data: { status: "running" },
    });

    // Load project and all nodes
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new Error(`Project ${projectId} not found`);
    }

    const nodes = await prisma.node.findMany({
      where: { projectId, status: 1 },
      include: { sceneries: { where: { status: 1 } } },
    });

    const projectData = toProjectData(project);
    const nodesData = typedNodes(nodes);

    // Load strategy overrides if a strategy profile is linked
    let strategyOverrides: StrategyOverrideEntry[] | undefined;
    if (strategyProfileId) {
      const overrides = await prisma.strategyOverride.findMany({
        where: { strategyProfileId },
      });
      if (overrides.length) {
        strategyOverrides = overrides.map((o) => ({
          nodeId: o.nodeId,
          changeType: o.changeType as "absolute" | "percentage" | "override",
          changeValue: o.changeValue,
          years: (o.years as Record<string, number>) ?? null,
        }));
      }
    }

    const simConfig = {
      projectId,
      steps,
      activeNodeIds: nodeIds,
      sceneryName,
      year,
      ...(sampling ? { sampling } : {}),
      ...(autoStop ? { autoStop } : {}),
      ...(strategyOverrides ? { strategyOverrides } : {}),
    };

    // Use advanced runner when sampling or autoStop config present
    const useAdvanced = sampling || autoStop;

    const result = useAdvanced
      ? runSimulationAdvanced(
          simConfig,
          nodesData,
          projectData,
          (current, total, convergence) => {
            const pct = Math.round((current / Math.max(total, 1)) * 100);
            job.updateProgress(pct);
            if (pct % 10 === 0) {
              prisma.simulation.update({
                where: { id: simulationId },
                data: { progress: pct },
              }).catch(() => {}); // fire-and-forget
            }
          }
        )
      : runSimulation(
          simConfig,
          nodesData,
          projectData,
          (current, total) => {
            const pct = Math.round((current / total) * 100);
            job.updateProgress(pct);
            if (pct % 10 === 0) {
              prisma.simulation.update({
                where: { id: simulationId },
                data: { progress: pct },
              }).catch(() => {}); // fire-and-forget
            }
          }
        );

    // Build model snapshot for reproducibility
    const modelSnapshot = {
      project: {
        yearFrom: project.yearFrom,
        yearTo: project.yearTo,
        defaultYear: (project as any).defaultYear ?? null,
        sceneryNames: project.sceneryNames,
        defaultGrowthPercentage: (project as any).defaultGrowthPercentage ?? null,
      },
      nodes: nodesData.map((n: any) => ({
        id: n.id,
        name: n.name,
        type: n.type,
        tier: n.tier,
        parentNodeId: n.parentNodeId,
        unit: n.unit,
        formula: n.formula,
        distributionShape: n.distributionShape,
        sceneries: n.sceneries?.map((s: any) => ({ id: s.id, name: s.name, years: s.years })) ?? [],
      })),
      ...(sampling ? { sampling } : {}),
      ...(autoStop ? { autoStop } : {}),
      ...(result.convergence ? { convergence: result.convergence } : {}),
      ...(result.samplingMethod ? { samplingMethod: result.samplingMethod } : {}),
      ...(strategyProfileId ? { strategyProfileId } : {}),
      ...(strategyOverrides ? { strategyOverrides } : {}),
      modelHash: computeModelHash(
        nodesData.map((n: any) => ({
          id: n.id,
          name: n.name,
          type: n.type,
          formula: n.formula,
          distributionShape: n.distributionShape,
        })),
        sceneryName,
        year,
        nodeIds
      ),
    };

    // Convert percentiles Record to ordered array matching UI expectations
    const pctLabels = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const operationData = pctLabels.map((p) => result.percentiles[String(p)] ?? 0);

    // Save results
    await prisma.simulation.update({
      where: { id: simulationId },
      data: {
        samples: result.samples,
        csvData: result.csvData as any,
        operationData,
        executionTime: result.executionTime,
        modelSnapshot: modelSnapshot as any,
        progress: 100,
        status: "completed",
      },
    });

    return result.percentiles;
  } catch (error) {
    await prisma.simulation.update({
      where: { id: simulationId },
      data: { progress: 0, status: "failed" },
    });
    throw error;
  }
}
