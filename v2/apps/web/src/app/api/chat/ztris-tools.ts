import { z } from "zod";
import { tool } from "ai";
import { prisma } from "@ztris/db";
import { runSimulation, buildNodeMap } from "@ztris/shared";
import type { NodeWithSceneries, ProjectData } from "@ztris/shared";

/**
 * Create ztris-specific AI tools that wrap tRPC caller methods.
 * Each tool operates within the authenticated user's context.
 */
export function createZtrisTools(userId: string) {
  const createProject = tool({
    description:
      "Create a new project. Returns the project ID which you must use for all subsequent addNode calls. Call this FIRST when the user wants to build a new model.",
    inputSchema: z.object({
      name: z.string().describe("Project name (e.g., 'USALI Hotel Model')"),
      yearFrom: z.number().describe("Start year (e.g., 2024)"),
      yearTo: z.number().describe("End year (e.g., 2028)"),
      sceneryNames: z
        .array(z.string())
        .default(["Base Case"])
        .describe('Scenario names (e.g., ["Base Case", "Optimistic", "Pessimistic"])'),
      description: z.string().nullable().optional(),
    }),
    execute: async ({ name, yearFrom, yearTo, sceneryNames, description }) => {
      const { generateSlug } = await import("@ztris/shared");
      const id = crypto.randomUUID();
      const project = await prisma.project.create({
        data: {
          id,
          slug: generateSlug(name, id),
          userId,
          name,
          yearFrom,
          yearTo,
          sceneryNames: sceneryNames as any,
          description,
        },
      });

      return {
        success: true,
        project: {
          id: project.id,
          slug: project.slug,
          name: project.name,
          yearFrom: project.yearFrom,
          yearTo: project.yearTo,
          sceneryNames,
        },
      };
    },
  });

  const defineSubsystems = tool({
    description:
      "Define ontologies for the model. Each ontology is a self-contained business system with its own inputs, logic, and core output. Call this after create_project (Phase 0), OR on an existing project to add new ontologies — new ones are appended, existing ones are preserved.",
    inputSchema: z.object({
      projectId: z.string().describe("The project ID"),
      subsystems: z
        .array(
          z.object({
            name: z
              .string()
              .describe("Ontology name (e.g., 'Room Revenue', 'F&B Operations')"),
            description: z
              .string()
              .describe(
                "Rich description of this ontology: what it models, its key inputs, its internal logic, and its output metric. This guides the AI when building nodes inside this ontology."
              ),
            color: z
              .string()
              .optional()
              .describe("Hex color for visual grouping (e.g., '#4F46E5')"),
            behavior: z
              .string()
              .optional()
              .describe("Short description of what this ontology models, e.g. 'Models room revenue from occupancy x ADR'"),
          })
        )
        .describe("Ordered list of ontologies that compose the business model"),
    }),
    execute: async ({ projectId, subsystems }) => {
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
      });
      if (!project) return { error: "Project not found or access denied." };

      const defaultColors = [
        "#4F46E5", "#0891B2", "#059669", "#D97706", "#DC2626",
        "#7C3AED", "#DB2777", "#2563EB", "#65A30D", "#EA580C",
      ];

      const created: Array<{ id: string; name: string; description: string }> = [];

      for (let i = 0; i < subsystems.length; i++) {
        const s = subsystems[i];
        const group = await prisma.nodeGroup.create({
          data: {
            projectId,
            name: s.name,
            description: s.description,
            color: s.color || defaultColors[i % defaultColors.length],
            sortOrder: i,
            ...(s.behavior ? { behavior: s.behavior } : {}),
          },
        });
        created.push({ id: group.id, name: group.name, description: group.description || "" });
      }

      return {
        success: true,
        ontologyCount: created.length,
        ontologies: created,
      };
    },
  });

  const listNodes = tool({
    description:
      "Get the full project tree with all nodes, their sceneries, and ontology assignments. Returns both the node tree and the list of ontologies with their core nodes. ALWAYS call this first to understand the project structure before making any changes.",
    inputSchema: z.object({
      projectId: z.string().describe("The project ID to inspect"),
    }),
    execute: async ({ projectId }) => {
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
        include: {
          nodes: {
            where: { status: 1 },
            include: {
              sceneries: { where: { status: 1 } },
              subsystem: { select: { id: true, name: true } },
            },
            orderBy: [{ tier: "asc" }, { id: "asc" }],
          },
          subsystems: {
            orderBy: { sortOrder: "asc" },
            include: {
              coreNode: { select: { id: true, name: true } },
              _count: { select: { nodes: true } },
            },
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
        ontologies: (project as any).subsystems?.map((s: any) => ({
          id: s.id,
          name: s.name,
          description: s.description,
          behavior: s.behavior,
          color: s.color,
          coreNode: s.coreNode,
          nodeCount: s._count?.nodes ?? 0,
        })) ?? [],
        nodes: project.nodes.map((n) => ({
          id: n.id,
          name: n.name,
          tier: n.tier,
          type: n.type,
          role: (n as any).role ?? null,
          parentNodeId: n.parentNodeId,
          unit: n.unit,
          formula: n.formula,
          distributionShape: n.distributionShape,
          ontologyId: (n as any).subsystem?.id ?? null,
          ontologyName: (n as any).subsystem?.name ?? null,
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
      "Create a single node in the tree. IMPORTANT: Always specify parentNodeId to connect the node to the tree — only use null for root nodes or global assumptions. Set role to classify the node's purpose. Prefer build_tree for bulk creation. Auto-creates sceneries with provided yearValues (or zeros).",
    inputSchema: z.object({
      projectId: z.string().describe("The project ID"),
      parentNodeId: z
        .string()
        .nullable()
        .describe("Parent node ID (null for root/tier-0 node). ALWAYS set this when adding to an existing tree."),
      name: z.string().describe("Node name (e.g., 'Marketing Costs')"),
      tier: z
        .number()
        .describe("Hierarchy level (parent tier + 1). Tier 0 = root."),
      type: z
        .enum(["CONSTANT", "VARIABLE"])
        .default("CONSTANT")
        .describe("CONSTANT for leaf values, VARIABLE for formula-computed"),
      role: z
        .enum(["core", "driver", "intermediate", "derived", "assumption"])
        .optional()
        .describe("Node role: core (ontology output), driver (user input), intermediate (formula step), derived (inferred KPI), assumption (global input)"),
      subsystemId: z
        .string()
        .optional()
        .describe("Ontology ID to assign this node to"),
      unit: z
        .string()
        .nullable()
        .optional()
        .describe("Base value for CONSTANT nodes (e.g., '5000')"),
      yearValues: z
        .record(z.string(), z.number())
        .optional()
        .describe(
          'Initial year values for all sceneries, e.g. {"2024": 5000, "2025": 5500}. If omitted, defaults to 0.'
        ),
      description: z.string().nullable().optional(),
    }),
    execute: async ({ projectId, parentNodeId, name, tier, type, role, subsystemId, unit, yearValues, description }) => {
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
      });
      if (!project) return { error: "Project not found or access denied." };

      const sceneryNames = (project.sceneryNames as string[]) || [];
      const years: Record<string, number> = {};
      for (let y = project.yearFrom; y <= project.yearTo; y++) {
        years[String(y)] = yearValues?.[String(y)] ?? 0;
      }

      const node = await prisma.node.create({
        data: {
          projectId,
          parentNodeId,
          name,
          tier,
          type,
          role: role ?? null,
          subsystemId: subsystemId ?? undefined,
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
          role: node.role,
          sceneries: node.sceneries.map((s) => ({
            id: s.id,
            name: s.name,
          })),
        },
      };
    },
  });

  const buildTree = tool({
    description: `Phase 1: Create an ontology's node tree structure in a single call. Each node has a temporary "ref" ID (e.g. "root", "revenue", "adr") used for cross-referencing parentRef within this batch. Returns a mapping of ref→real UUID.

Call this ONCE PER ONTOLOGY. Pass the subsystemId from define_ontologies so nodes are assigned to their ontology. Pass node names, hierarchy (parentRef), and tentative types. Do NOT include yearValues or formulas — those are set in Phase 2 via refine_nodes.`,
    inputSchema: z.object({
      projectId: z.string().describe("The project ID"),
      subsystemId: z
        .string()
        .optional()
        .describe("Ontology ID from define_ontologies. All nodes in this batch will be assigned to this ontology."),
      nodes: z
        .array(
          z.object({
            ref: z
              .string()
              .describe(
                'Temporary reference ID for this node within the batch (e.g. "revenue", "adr")'
              ),
            parentRef: z
              .string()
              .nullable()
              .describe("Parent node ref (null for root)"),
            name: z.string().describe("Node display name"),
            type: z
              .enum(["CONSTANT", "VARIABLE"])
              .default("CONSTANT"),
            yearValues: z
              .record(z.string(), z.number())
              .optional()
              .describe(
                'Year values for CONSTANT nodes, e.g. {"2024": 5000, "2025": 5500}'
              ),
            formula: z
              .array(z.string())
              .optional()
              .describe(
                'Formula for VARIABLE nodes using ref IDs, e.g. ["adr", "*", "occ_rooms"]'
              ),
            unit: z.string().nullable().optional(),
            description: z.string().nullable().optional(),
            isCoreNode: z
              .boolean()
              .optional()
              .describe("If true, this node is the primary output (core) of the ontology"),
            role: z
              .enum(["core", "driver", "intermediate", "derived", "assumption"])
              .optional()
              .describe("Node role classification"),
            existingParentId: z
              .string()
              .optional()
              .describe("Real UUID of an existing node to use as parent (when adding to an existing tree). Takes precedence over parentRef."),
          })
        )
        .describe(
          "Ordered list of nodes. Parents MUST appear before their children."
        ),
    }),
    execute: async ({ projectId, subsystemId, nodes: inputNodes }) => {
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
      });
      if (!project) return { error: "Project not found or access denied." };

      const sceneryNames = (project.sceneryNames as string[]) || [];
      const refToId = new Map<string, string>();
      const created: Array<{ ref: string; id: string; name: string; type: string }> = [];

      // Look up existing parent tiers for existingParentId references
      const existingParentTiers = new Map<string, number>();
      const existingParentIds = inputNodes
        .filter((n) => n.existingParentId)
        .map((n) => n.existingParentId!);
      if (existingParentIds.length > 0) {
        const existingParents = await prisma.node.findMany({
          where: { id: { in: existingParentIds }, projectId },
          select: { id: true, tier: true },
        });
        for (const ep of existingParents) {
          existingParentTiers.set(ep.id, ep.tier);
        }
      }

      // Calculate tier for each node based on parent chain
      const refToTier = new Map<string, number>();
      for (const n of inputNodes) {
        if (n.existingParentId) {
          const parentTier = existingParentTiers.get(n.existingParentId) ?? -1;
          refToTier.set(n.ref, parentTier + 1);
        } else if (!n.parentRef) {
          refToTier.set(n.ref, 0);
        } else {
          const parentTier = refToTier.get(n.parentRef);
          refToTier.set(n.ref, (parentTier ?? -1) + 1);
        }
      }

      // Create all nodes in order (parents first)
      for (const n of inputNodes) {
        const parentId = n.existingParentId || (n.parentRef ? refToId.get(n.parentRef) ?? null : null);
        const tier = refToTier.get(n.ref) ?? 0;

        // Build year values
        const years: Record<string, number> = {};
        for (let y = project.yearFrom; y <= project.yearTo; y++) {
          years[String(y)] = n.yearValues?.[String(y)] ?? 0;
        }

        // Resolve formula refs → real IDs
        let formula: string[] | undefined;
        if (n.formula && n.type === "VARIABLE") {
          formula = n.formula.map((token) => {
            const resolved = refToId.get(token);
            return resolved ?? token; // operators pass through unchanged
          });
        }

        const node = await prisma.node.create({
          data: {
            projectId,
            parentNodeId: parentId,
            subsystemId: subsystemId || undefined,
            role: n.role ?? null,
            name: n.name,
            tier,
            type: n.type,
            unit: n.unit,
            description: n.description,
            formula: formula ?? [],
            distributionShape: [
              { name: "Normal", min: "0", max: "0", stDev: "0", rate: "0", mean: "0", type: "static" },
            ],
            sceneries: {
              create: sceneryNames.map((sn) => ({
                name: sn,
                years,
              })),
            },
          },
        });

        refToId.set(n.ref, node.id);
        created.push({ ref: n.ref, id: node.id, name: n.name, type: n.type });
      }

      // Link core node to subsystem if any node has isCoreNode flag
      if (subsystemId) {
        for (const n of inputNodes) {
          if (n.isCoreNode) {
            const realId = refToId.get(n.ref);
            if (realId) {
              await prisma.nodeGroup.update({
                where: { id: subsystemId },
                data: { coreNodeId: realId },
              });
            }
            break; // only one core node per subsystem
          }
        }
      }

      return {
        success: true,
        nodeCount: created.length,
        mapping: Object.fromEntries(refToId),
        nodes: created,
      };
    },
  });

  const updateNode = tool({
    description:
      "Update a node's properties: name, type, distribution, or unit value.",
    inputSchema: z.object({
      nodeId: z.string().describe("The node ID to update"),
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
      splits: z.record(
        z.string(),
        z.record(z.string(), z.record(z.string(), z.number()))
      ).nullable().optional()
        .describe('Year-varying dimensional splits. Structure: { "dimension": { "category": { "year": share } } }. Shares per dimension must sum to 1.0 per year. Set to null to remove.'),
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
      if (updates.splits !== undefined)
        data.splits = updates.splits;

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
      nodeId: z.string().describe("The node ID to delete"),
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
      sceneryId: z.string().describe("The scenery ID to update"),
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
        .string()
        .describe("The VARIABLE node ID to set the formula for"),
      formula: z
        .array(z.string())
        .describe(
          'Formula tokens: node IDs (UUIDs) and operators ("+", "-", "*", "/")'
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
      projectId: z.string().describe("The project ID"),
      steps: z
        .number()
        .default(1000)
        .describe("Number of iterations (default: 1000)"),
      sceneryName: z
        .string()
        .describe('Scenario name to use (e.g., "Base Case")'),
      year: z.string().describe('Year to simulate (e.g., "2025")'),
      activeNodeIds: z
        .array(z.string())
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

  const refineNodes = tool({
    description:
      "Phase 2: Batch-update multiple nodes in one call. Use after build_tree to set types, formulas, year values, distributions, and ontology assignments. For each node, provide its real UUID (from build_tree mapping or list_nodes) and the fields to update.",
    inputSchema: z.object({
      projectId: z.string().describe("The project ID"),
      ontologyId: z
        .string()
        .optional()
        .describe("Ontology ID to assign ALL nodes in this batch to. Use when configuring an ontology on existing nodes."),
      refinements: z
        .array(
          z.object({
            nodeId: z.string().describe("Real node UUID"),
            parentNodeId: z
              .string()
              .nullable()
              .optional()
              .describe("Set or change the parent node (reparent). Use to fix orphaned nodes."),
            role: z
              .enum(["core", "driver", "intermediate", "derived", "assumption"])
              .optional()
              .describe("Set the node's role classification"),
            type: z
              .enum(["CONSTANT", "VARIABLE"])
              .optional()
              .describe("Change node type"),
            formula: z
              .array(z.string())
              .optional()
              .describe(
                'Formula for VARIABLE nodes — array of real node UUIDs and operators, e.g. ["<uuid>", "+", "<uuid>"]'
              ),
            yearValues: z
              .record(z.string(), z.number())
              .optional()
              .describe(
                'Year values for CONSTANT nodes — updates Base Case scenery, e.g. {"2024": 5000, "2025": 5500}'
              ),
            distributionShape: z
              .array(
                z.object({
                  name: z.string().describe("Distribution name: Normal, Triangular, Uniform, LogNormal, etc."),
                  mean: z.string().optional(),
                  stDev: z.string().optional(),
                  min: z.string().optional(),
                  max: z.string().optional(),
                  mode: z.string().optional(),
                  rate: z.string().optional(),
                  type: z.string().optional().default("static"),
                }).passthrough()
              )
              .optional()
              .describe("Distribution config for Monte Carlo simulation"),
            unit: z.string().nullable().optional().describe("Node base value"),
            description: z.string().nullable().optional(),
          })
        )
        .describe("Array of node refinements to apply"),
    }),
    execute: async ({ projectId, ontologyId, refinements }) => {
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
      });
      if (!project) return { error: "Project not found or access denied." };

      const results: Array<{ nodeId: string; name: string; updated: string[] }> = [];

      for (const r of refinements) {
        const node = await prisma.node.findFirst({
          where: { id: r.nodeId, projectId },
          include: { sceneries: { where: { status: 1 } } },
        });
        if (!node) {
          results.push({ nodeId: r.nodeId, name: "?", updated: ["ERROR: node not found"] });
          continue;
        }

        const data: Record<string, unknown> = {};
        const updatedFields: string[] = [];

        // Assign to ontology if specified at batch level
        if (ontologyId) {
          data.subsystemId = ontologyId;
          updatedFields.push("ontologyId");
        }

        // Reparent node
        if (r.parentNodeId !== undefined) {
          data.parentNodeId = r.parentNodeId;
          updatedFields.push("parentNodeId");
          // Recompute tier based on new parent
          if (r.parentNodeId) {
            const parent = await prisma.node.findUnique({
              where: { id: r.parentNodeId },
              select: { tier: true },
            });
            if (parent) {
              data.tier = parent.tier + 1;
              updatedFields.push("tier");
            }
          } else {
            data.tier = 0;
            updatedFields.push("tier");
          }
        }

        // Set role
        if (r.role !== undefined) {
          data.role = r.role;
          updatedFields.push("role");
        }

        if (r.type !== undefined) {
          data.type = r.type;
          updatedFields.push("type");
        }
        if (r.formula !== undefined) {
          data.formula = r.formula;
          updatedFields.push("formula");
        }
        if (r.distributionShape !== undefined) {
          data.distributionShape = r.distributionShape as any;
          updatedFields.push("distributionShape");
        }
        if (r.unit !== undefined) {
          data.unit = r.unit;
          updatedFields.push("unit");
        }
        if (r.description !== undefined) {
          data.description = r.description;
          updatedFields.push("description");
        }

        if (Object.keys(data).length > 0) {
          await prisma.node.update({ where: { id: r.nodeId }, data });
        }

        // Update Base Case scenery year values
        if (r.yearValues) {
          const baseScenery = node.sceneries.find((s) => s.name === "Base Case");
          if (baseScenery) {
            const existingYears = (baseScenery.years as Record<string, number>) || {};
            const mergedYears = { ...existingYears, ...r.yearValues };
            await prisma.scenery.update({
              where: { id: baseScenery.id },
              data: { years: mergedYears },
            });
            updatedFields.push("yearValues");
          }
        }

        results.push({ nodeId: r.nodeId, name: node.name, updated: updatedFields });
      }

      return {
        success: true,
        refinedCount: results.filter((r) => !r.updated.includes("ERROR: node not found")).length,
        results,
      };
    },
  });

  const setScenarioValues = tool({
    description:
      "Phase 3: Batch-set year values for a specific scenario across multiple nodes. Use when the user explicitly requests scenario variations (e.g., Optimistic, Pessimistic).",
    inputSchema: z.object({
      projectId: z.string().describe("The project ID"),
      sceneryName: z
        .string()
        .describe('Scenario name, e.g. "Optimistic" or "Pessimistic"'),
      nodeValues: z
        .array(
          z.object({
            nodeId: z.string().describe("Real node UUID"),
            yearValues: z
              .record(z.string(), z.number())
              .describe('Year values, e.g. {"2024": 200, "2025": 220}'),
          })
        )
        .describe("Array of node-year value pairs for this scenario"),
    }),
    execute: async ({ projectId, sceneryName, nodeValues }) => {
      const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
      });
      if (!project) return { error: "Project not found or access denied." };

      let updatedCount = 0;

      for (const nv of nodeValues) {
        const scenery = await prisma.scenery.findFirst({
          where: {
            nodeId: nv.nodeId,
            name: sceneryName,
            node: { projectId },
            status: 1,
          },
        });
        if (!scenery) continue;

        const existingYears = (scenery.years as Record<string, number>) || {};
        const mergedYears = { ...existingYears, ...nv.yearValues };
        await prisma.scenery.update({
          where: { id: scenery.id },
          data: { years: mergedYears },
        });
        updatedCount++;
      }

      return {
        success: true,
        sceneryName,
        updatedCount,
        totalRequested: nodeValues.length,
      };
    },
  });

  return {
    create_project: createProject,
    define_ontologies: defineSubsystems,
    list_nodes: listNodes,
    add_node: addNode,
    build_tree: buildTree,
    update_node: updateNode,
    delete_node: deleteNode,
    update_scenery: updateScenery,
    set_formula: setFormula,
    refine_nodes: refineNodes,
    set_scenario_values: setScenarioValues,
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
