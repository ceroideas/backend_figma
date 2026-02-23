import type { Job } from "bullmq";
import { prisma } from "@ztris/db";
import { runSimulation, typedNodes, toProjectData } from "@ztris/shared";

interface SimulationJobData {
  simulationId: number;
  projectId: number;
  steps: number;
  nodeIds: number[];
  sceneryName: string;
  year: string;
}

export async function processSimulation(job: Job<SimulationJobData>) {
  const { simulationId, projectId, steps, nodeIds, sceneryName, year } = job.data;

  try {
    // Update simulation status
    await prisma.simulation.update({
      where: { id: simulationId },
      data: { status: "running" },
    });

    // Load project and all nodes
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        nodes: {
          where: { status: 1 },
          include: { sceneries: { where: { status: 1 } } },
        },
      },
    });

    if (!project) {
      throw new Error(`Project ${projectId} not found`);
    }

    const projectData = toProjectData(project);
    const nodesData = typedNodes(project.nodes);

    // Run simulation with progress updates
    const result = runSimulation(
      {
        projectId,
        steps,
        activeNodeIds: nodeIds,
        sceneryName,
        year,
      },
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

    // Save results
    await prisma.simulation.update({
      where: { id: simulationId },
      data: {
        samples: result.samples,
        csvData: result.csvData as unknown as undefined,
        operationData: result.percentiles,
        executionTime: result.executionTime,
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
