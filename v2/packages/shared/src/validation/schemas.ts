import { z } from "zod";

// --- Reusable sub-schemas to replace z.any() ---

// Formula: array of node IDs (numbers) and operator strings
const formulaSchema = z.array(z.union([z.number(), z.string()])).nullable();

// NewFormula: array of CalcItem objects (UI-level formula representation)
const newFormulaSchema = z
  .array(
    z.object({
      name: z.string(),
      operator: z.boolean(),
      id: z.union([z.number(), z.string()]).optional(),
      img: z.string().optional(),
    })
  )
  .nullable();

// Position: map of node ID string → {x, y} coordinates
const positionSchema = z
  .record(z.string(), z.object({ x: z.number(), y: z.number() }))
  .optional();

// Distribution shape: matches DistributionShape interface from formula/types.ts
const distributionShapeSchema = z
  .object({
    name: z.string(),
    mean: z.union([z.number(), z.string()]).optional(),
    stDev: z.union([z.number(), z.string()]).optional(),
    min: z.union([z.number(), z.string()]).optional(),
    max: z.union([z.number(), z.string()]).optional(),
    mode: z.union([z.number(), z.string()]).optional(),
    rate: z.union([z.number(), z.string()]).optional(),
    lambda: z.union([z.number(), z.string()]).optional(),
    lamda: z.union([z.number(), z.string()]).optional(),
    trials: z.union([z.number(), z.string()]).optional(),
    probability: z.union([z.number(), z.string()]).optional(),
    alpha: z.union([z.number(), z.string()]).optional(),
    beta: z.union([z.number(), z.string()]).optional(),
    form: z.union([z.number(), z.string()]).optional(),
    scale: z.union([z.number(), z.string()]).optional(),
    population: z.union([z.number(), z.string()]).optional(),
    success: z.union([z.number(), z.string()]).optional(),
    type: z.string().optional(),
  })
  .passthrough();

// DynamicYear formula: array of DynamicYearFormulaPart objects or empty array
const dynamicYearFormulaPartSchema = z.object({
  formula: z.array(z.union([z.number(), z.string()])),
  showFormula: z.array(z.object({
    name: z.string(),
    operator: z.boolean(),
    id: z.union([z.number(), z.string()]).optional(),
    img: z.string().optional(),
  })).optional(),
});

const dynamicYearsSchema = z
  .array(z.object({
    year: z.number(),
    formula: z.array(z.union([dynamicYearFormulaPartSchema, z.number(), z.string()])),
  }))
  .nullable();

// CSV data from simulations
const csvDataSchema = z
  .array(z.record(z.string(), z.union([z.string(), z.number()])))
  .nullable();

// Node IDs array (for simulation node selection)
const nodeIdsSchema = z.array(z.number()).nullable();

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const registerSchema = z.object({
  name: z.string().min(1).max(255),
  email: z.string().email().max(255),
  password: z.string().min(8),
  phone: z.string().optional(),
});

export const sendResetCodeSchema = z.object({
  email: z.string().email(),
});

export const checkResetCodeSchema = z.object({
  hashed: z.string(),
  code: z.string().min(1),
});

export const resetPasswordSchema = z.object({
  email: z.string().email(),
  emailHashed: z.string(),
  password: z.string().min(8),
});

// Project schemas
export const createProjectSchema = z.object({
  name: z.string().min(1),
  yearFrom: z.number().int(),
  yearTo: z.number().int(),
  sceneryNames: z.array(z.string()).default([]),
  defaultYear: z.number().int().optional(),
  lineColor: z.string().nullable().optional(),
  defaultGrowth: z.number().int().nullable().optional(),
  defaultGrowthPercentage: z.number().nullable().optional(),
});

export const updateProjectSchema = z.object({
  id: z.number().int(),
  name: z.string().min(1).optional(),
  yearFrom: z.number().int().optional(),
  yearTo: z.number().int().optional(),
  sceneryNames: z.array(z.string()).optional(),
  defaultYear: z.number().int().nullable().optional(),
  lineColor: z.string().nullable().optional(),
  defaultGrowth: z.number().int().nullable().optional(),
  defaultGrowthPercentage: z.number().nullable().optional(),
  thumb: z.string().max(2_800_000).refine(
    (s) => s.startsWith("data:image/"),
    "Thumbnail must be a data:image/ URI"
  ).nullable().optional(),
  status: z.number().int().optional(),
});

export const savePositionSchema = z.object({
  id: z.number().int(),
  position: positionSchema,
});

export const saveZoomSchema = z.object({
  id: z.number().int(),
  zoom: z.number(),
});

// Node schemas
export const distributionConfigSchema = z.object({
  name: z.string(),
  mean: z.union([z.number(), z.string()]).optional(),
  stDev: z.union([z.number(), z.string()]).optional(),
  min: z.union([z.number(), z.string()]).optional(),
  max: z.union([z.number(), z.string()]).optional(),
  mode: z.union([z.number(), z.string()]).optional(),
  rate: z.union([z.number(), z.string()]).optional(),
  lambda: z.union([z.number(), z.string()]).optional(),
  trials: z.union([z.number(), z.string()]).optional(),
  probability: z.union([z.number(), z.string()]).optional(),
  alpha: z.union([z.number(), z.string()]).optional(),
  beta: z.union([z.number(), z.string()]).optional(),
  form: z.union([z.number(), z.string()]).optional(),
  scale: z.union([z.number(), z.string()]).optional(),
  population: z.union([z.number(), z.string()]).optional(),
  success: z.union([z.number(), z.string()]).optional(),
  type: z.string().optional(),
}).passthrough();

export const createNodeSchema = z.object({
  projectId: z.number().int(),
  parentNodeId: z.number().int().nullable().optional(),
  tier: z.number().int(),
  name: z.string().min(1),
  description: z.string().nullable().optional(),
  type: z.enum(["CONSTANT", "VARIABLE"]).default("CONSTANT"),
  distributionShape: z.array(distributionShapeSchema).nullable().optional(),
  unit: z.string().nullable().optional(),
  formula: formulaSchema.optional(),
  newFormula: newFormulaSchema.optional(),
  hiddenTable: z.boolean().default(false),
  hiddenNode: z.boolean().default(false),
  defaultYear: z.number().int().nullable().optional(),
  lineColor: z.string().nullable().optional(),
  defaultGrowth: z.number().int().nullable().optional(),
  defaultGrowthPercentage: z.number().nullable().optional(),
});

export const updateNodeSchema = z.object({
  id: z.number().int(),
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  type: z.enum(["CONSTANT", "VARIABLE"]).optional(),
  distributionShape: z.array(distributionShapeSchema).nullable().optional(),
  unit: z.string().nullable().optional(),
  formula: formulaSchema.optional(),
  newFormula: newFormulaSchema.optional(),
  hiddenTable: z.boolean().optional(),
  hiddenNode: z.boolean().optional(),
  status: z.number().int().optional(),
  defaultYear: z.number().int().nullable().optional(),
  lineColor: z.string().nullable().optional(),
  defaultGrowth: z.number().int().nullable().optional(),
  defaultGrowthPercentage: z.number().nullable().optional(),
});

// Scenery schemas
export const createScenerySchema = z.object({
  nodeId: z.number().int(),
  name: z.string().min(1),
  years: z.record(z.string(), z.number()),
  dynamicYears: dynamicYearsSchema.optional(),
  propagate: z.boolean().default(true),
});

export const updateScenerySchema = z.object({
  id: z.number().int(),
  years: z.record(z.string(), z.number()).optional(),
  dynamicYears: dynamicYearsSchema.optional(),
  status: z.number().int().optional(),
});

// Simulation schemas
export const runSimulationSchema = z.object({
  projectId: z.number().int(),
  name: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  steps: z.number().int().nullable().optional(),
  color: z.string().nullable().optional(),
  nodes: nodeIdsSchema.optional(),
  nodeIds: z.array(z.number().int()).optional(), // alias
  samples: z.array(z.number()).optional(),
  csvData: csvDataSchema.optional(),
  operationData: z.record(z.string(), z.unknown()).nullable().optional(),
  simulation: z.string().optional(),
});

export const updateSimulationSchema = z.object({
  id: z.number().int(),
  name: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  steps: z.number().int().nullable().optional(),
  color: z.string().nullable().optional(),
  nodes: nodeIdsSchema.optional(),
  samples: z.array(z.number()).nullable().optional(),
  csvData: csvDataSchema.optional(),
  operationData: z.record(z.string(), z.unknown()).nullable().optional(),
  simulation: z.string().nullable().optional(),
  chartImage: z.string().nullable().optional(), // v2 alias
});

// Formula evaluation
export const evaluateExpressionSchema = z.object({
  expression: z.string(),
});

export const evaluateBatchSchema = z.object({
  expressions: z.array(z.string()),
});

// Admin schemas
export const updateUserSchema = z.object({
  id: z.number().int(),
  name: z.string().optional(),
  email: z.string().email().optional(),
  isAdmin: z.boolean().optional(),
  isEnabled: z.boolean().optional(),
  phone: z.string().nullable().optional(),
});

export const adminListSchema = z.object({
  page: z.number().int().default(1),
  perPage: z.number().int().default(20),
  search: z.string().optional(),
});

export const adminStatsDateSchema = z.object({
  year: z.number().int(),
  month: z.number().int().min(1).max(12),
});

// updateAll schema - port of updateProject2
export const updateAllProjectSchema = z.object({
  id: z.number().int(),
  name: z.string().optional(),
  yearFrom: z.number().int().optional(),
  yearTo: z.number().int().optional(),
  sceneries: z.array(z.string()).optional(),
  sceneriesData: z.array(z.object({
    id: z.number().int(),
    name: z.string(),
  })).optional(),
  status: z.number().int().optional(),
  defaultYear: z.number().int().nullable().optional(),
  lineColor: z.string().nullable().optional(),
  defaultGrowth: z.number().int().nullable().optional(),
  defaultGrowthPercentage: z.number().nullable().optional(),
});

// saveSceneryNoPropagation schema - port of saveSceneryNoPropagation
export const saveSceneryNoPropagationSchema = z.object({
  data: z.array(z.object({
    nodeId: z.number().int(),
    name: z.string(),
    years: z.record(z.string(), z.number()),
  })),
});

// Type exports
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type CreateNodeInput = z.infer<typeof createNodeSchema>;
export type UpdateNodeInput = z.infer<typeof updateNodeSchema>;
export type CreateSceneryInput = z.infer<typeof createScenerySchema>;
export type UpdateSceneryInput = z.infer<typeof updateScenerySchema>;
export type RunSimulationInput = z.infer<typeof runSimulationSchema>;
export type DistributionConfig = z.infer<typeof distributionConfigSchema>;
