import { z } from "zod";
import { tool } from "ai";
import { prisma } from "@ztris/db";
import { runSimulation, buildNodeMap } from "@ztris/shared";
import type { NodeWithSceneries, ProjectData } from "@ztris/shared";

/**
 * Create ztris-specific AI tools that wrap tRPC caller methods.
 * Each tool operates within the authenticated user's context.
 */
export function createZtrisTools(userId: number) {
  const listNodes = tool({
    description:
      "Get the full project tree with all nodes and their sceneries. ALWAYS call this first to understand the project structure before making any changes.",
    inputSchema: z.object({
      projectId: z.number().describe("The project ID to inspect"),
    }),
    execute: async ({ projectId }) => {
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
        include: {
          nodes: {
            where: { status: 1 },
            include: {
              sceneries: { where: { status: 1 } },
            },
            orderBy: [{ tier: "asc" }, { id: "asc" }],
          },
        },
      });

      if (!project) {
        return { error: "Project not found or access denied." };
      }

      return {
        project: {
          id: project.id,
          name: project.name,
          yearFrom: project.yearFrom,
          yearTo: project.yearTo,
          sceneryNames: project.sceneryNames,
        },
        nodes: project.nodes.map((n) => ({
          id: n.id,
          name: n.name,
          tier: n.tier,
          type: n.type,
          parentNodeId: n.parentNodeId,
          unit: n.unit,
          formula: n.formula,
          distributionShape: n.distributionShape,
          sceneries: n.sceneries.map((s) => ({
            id: s.id,
            name: s.name,
            years: s.years,
          })),
        })),
      };
    },
  });

  const addNode = tool({
    description:
      "Create a new node in the project tree. Auto-creates sceneries for all project scenarios. Returns the created node.",
    inputSchema: z.object({
      projectId: z.number().describe("The project ID"),
      parentNodeId: z
        .number()
        .nullable()
        .describe("Parent node ID (null for root/tier-0 node)"),
      name: z.string().describe("Node name (e.g., 'Marketing Costs')"),
      tier: z
        .number()
        .describe("Hierarchy level (parent tier + 1). Tier 0 = root."),
      type: z
        .enum(["CONSTANT", "VARIABLE"])
        .default("CONSTANT")
        .describe("CONSTANT for leaf values, VARIABLE for formula-computed"),
      unit: z
        .string()
        .nullable()
        .optional()
        .describe("Base value for CONSTANT nodes (e.g., '5000')"),
      description: z.string().nullable().optional(),
    }),
    execute: async ({ projectId, parentNodeId, name, tier, type, unit, description }) => {
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
      });
      if (!project) return { error: "Project not found or access denied." };

      const sceneryNames = (project.sceneryNames as string[]) || [];
      const years: Record<string, number> = {};
      for (let y = project.yearFrom; y <= project.yearTo; y++) {
        years[String(y)] = 0;
      }

      const node = await prisma.node.create({
        data: {
          projectId,
          parentNodeId,
          name,
          tier,
          type,
          unit,
          description,
          sceneries: {
            create: sceneryNames.map((sn) => ({
              name: sn,
              years,
            })),
          },
        },
        include: { sceneries: true },
      });

      return {
        success: true,
        node: {
          id: node.id,
          name: node.name,
          tier: node.tier,
          type: node.type,
          sceneries: node.sceneries.map((s) => ({
            id: s.id,
            name: s.name,
          })),
        },
      };
    },
  });

  const updateNode = tool({
    description:
      "Update a node's properties: name, type, distribution, or unit value.",
    inputSchema: z.object({
      nodeId: z.number().describe("The node ID to update"),
      name: z.string().optional().describe("New node name"),
      type: z.enum(["CONSTANT", "VARIABLE"]).optional(),
      unit: z
        .string()
        .nullable()
        .optional()
        .describe("New base value for CONSTANT nodes"),
      distributionShape: z
        .any()
        .optional()
        .describe(
          'Distribution config array, e.g., [{"name":"Normal","mean":"100","stDev":"10"}]'
        ),
      description: z.string().nullable().optional(),
    }),
    execute: async ({ nodeId, ...updates }) => {
      const node = await prisma.node.findFirst({
        where: { id: nodeId, project: { userId } },
      });
      if (!node) return { error: "Node not found or access denied." };

      const data: Record<string, unknown> = {};
      if (updates.name !== undefined) data.name = updates.name;
      if (updates.type !== undefined) data.type = updates.type;
      if (updates.unit !== undefined) data.unit = updates.unit;
      if (updates.distributionShape !== undefined)
        data.distributionShape = updates.distributionShape;
      if (updates.description !== undefined)
        data.description = updates.description;

      const updated = await prisma.node.update({
        where: { id: nodeId },
        data,
      });

      return {
        success: true,
        node: {
          id: updated.id,
          name: updated.name,
          type: updated.type,
          unit: updated.unit,
        },
      };
    },
  });

  const deleteNode = tool({
    description:
      "Delete a node and cascade-delete all its children and sceneries. This is destructive.",
    inputSchema: z.object({
      nodeId: z.number().describe("The node ID to delete"),
    }),
    execute: async ({ nodeId }) => {
      const node = await prisma.node.findFirst({
        where: { id: nodeId, project: { userId } },
        select: { id: true, name: true },
      });
      if (!node) return { error: "Node not found or access denied." };

      await prisma.node.delete({ where: { id: nodeId } });

      return {
        success: true,
        deleted: { id: node.id, name: node.name },
      };
    },
  });

  const updateScenery = tool({
    description:
      'Change the year-by-year values for a specific scenario of a node. Years is an object like {"2024": 100, "2025": 110}.',
    inputSchema: z.object({
      sceneryId: z.number().describe("The scenery ID to update"),
      years: z
        .record(z.string(), z.number())
        .describe('Year values object, e.g., {"2024": 5000, "2025": 5500}'),
    }),
    execute: async ({ sceneryId, years }) => {
      const scenery = await prisma.scenery.findFirst({
        where: { id: sceneryId, node: { project: { userId } } },
        include: { node: { select: { name: true } } },
      });
      if (!scenery) return { error: "Scenery not found or access denied." };

      const updated = await prisma.scenery.update({
        where: { id: sceneryId },
        data: { years },
      });

      return {
        success: true,
        scenery: {
          id: updated.id,
          name: updated.name,
          nodeName: scenery.node.name,
          years: updated.years,
        },
      };
    },
  });

  const setFormula = tool({
    description:
      'Set the formula for a VARIABLE node. The formula is an array of node IDs (numbers) and operators (strings). Example: [3, "+", 5] means "Node 3 + Node 5".',
    inputSchema: z.object({
      nodeId: z
        .number()
        .describe("The VARIABLE node ID to set the formula for"),
      formula: z
        .array(z.union([z.number(), z.string()]))
        .describe(
          'Formula tokens: node IDs (numbers) and operators ("+", "-", "*", "/")'
        ),
    }),
    execute: async ({ nodeId, formula }) => {
      const node = await prisma.node.findFirst({
        where: { id: nodeId, project: { userId } },
      });
      if (!node) return { error: "Node not found or access denied." };
      if (node.type !== "VARIABLE") {
        return {
          error: `Node "${node.name}" is a ${node.type} node. Formulas can only be set on VARIABLE nodes.`,
        };
      }

      const updated = await prisma.node.update({
        where: { id: nodeId },
        data: { formula },
      });

      return {
        success: true,
        node: { id: updated.id, name: updated.name, formula: updated.formula },
      };
    },
  });

  const runSimulationTool = tool({
    description:
      "Run a Monte Carlo simulation on the project. Returns sample statistics and percentiles.",
    inputSchema: z.object({
      projectId: z.number().describe("The project ID"),
      steps: z
        .number()
        .default(1000)
        .describe("Number of iterations (default: 1000)"),
      sceneryName: z
        .string()
        .describe('Scenario name to use (e.g., "Base Case")'),
      year: z.string().describe('Year to simulate (e.g., "2025")'),
      activeNodeIds: z
        .array(z.number())
        .describe("Node IDs to sample from (CONSTANT nodes with distributions)"),
    }),
    execute: async ({ projectId, steps, sceneryName, year, activeNodeIds }) => {
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
        include: {
          nodes: {
            where: { status: 1 },
            include: { sceneries: { where: { status: 1 } } },
          },
        },
      });
      if (!project) return { error: "Project not found or access denied." };

      const nodes: NodeWithSceneries[] = project.nodes.map((n) => ({
        id: n.id,
        projectId: n.projectId,
        parentNodeId: n.parentNodeId,
        tier: n.tier,
        name: n.name,
        description: n.description,
        type: n.type as "CONSTANT" | "VARIABLE",
        distributionShape: n.distributionShape as any,
        unit: n.unit,
        formula: n.formula as any,
        newFormula: n.newFormula as any,
        hiddenTable: n.hiddenTable,
        hiddenNode: n.hiddenNode,
        status: n.status,
        defaultYear: n.defaultYear,
        lineColor: n.lineColor,
        defaultGrowth: n.defaultGrowth,
        defaultGrowthPercentage: n.defaultGrowthPercentage,
        sceneries: n.sceneries.map((s) => ({
          id: s.id,
          nodeId: s.nodeId,
          name: s.name,
          years: s.years as Record<string, number>,
          dynamicYears: s.dynamicYears as any,
          status: s.status,
        })),
      }));

      const projectData: ProjectData = {
        id: project.id,
        yearFrom: project.yearFrom,
        yearTo: project.yearTo,
        sceneryNames: (project.sceneryNames as string[]) || [],
        defaultYear: project.defaultYear,
        defaultGrowthPercentage: project.defaultGrowthPercentage,
      };

      const result = runSimulation(
        { projectId, steps, activeNodeIds, sceneryName, year },
        nodes,
        projectData
      );

      return {
        success: true,
        steps,
        sampleCount: result.samples.length,
        percentiles: result.percentiles,
        executionTime: result.executionTime,
        mean:
          result.samples.length > 0
            ? result.samples.reduce((a, b) => a + b, 0) / result.samples.length
            : 0,
        min: result.samples.length > 0 ? Math.min(...result.samples) : 0,
        max: result.samples.length > 0 ? Math.max(...result.samples) : 0,
        stdDev: computeStdDev(result.samples),
      };
    },
  });

  const queryProjectDb = tool({
    description:
      "Run a read-only SQL query scoped to the current user's projects. Only SELECT queries are allowed. Use for inspecting raw data.",
    inputSchema: z.object({
      sql: z
        .string()
        .describe(
          "SQL query (SELECT only). Tables: projects, nodes, sceneries, simulations."
        ),
    }),
    execute: async ({ sql }) => {
      const normalized = sql.trim().toLowerCase();
      if (
        !normalized.startsWith("select") &&
        !normalized.startsWith("with")
      ) {
        return {
          error:
            "Only SELECT/WITH queries are allowed. No INSERT, UPDATE, DELETE, or DDL.",
        };
      }

      try {
        const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
          sql
        );
        const serialized = rows.slice(0, 100).map((row) => {
          const out: Record<string, unknown> = {};
          for (const [k, v] of Object.entries(row)) {
            if (typeof v === "bigint") out[k] = Number(v);
            else if (v instanceof Date) out[k] = v.toISOString();
            else out[k] = v;
          }
          return out;
        });

        return {
          rowCount: serialized.length,
          truncated: rows.length > 100,
          rows: serialized,
        };
      } catch (err: any) {
        return { error: `Query failed: ${err.message}` };
      }
    },
  });

  return {
    list_nodes: listNodes,
    add_node: addNode,
    update_node: updateNode,
    delete_node: deleteNode,
    update_scenery: updateScenery,
    set_formula: setFormula,
    run_simulation: runSimulationTool,
    query_project_db: queryProjectDb,
  };
}

function computeStdDev(samples: number[]): number {
  if (samples.length === 0) return 0;
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  const variance =
    samples.reduce((sum, x) => sum + (x - mean) ** 2, 0) / samples.length;
  return Math.sqrt(variance);
}
