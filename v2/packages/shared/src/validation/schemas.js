import { z } from "zod";
// Auth schemas
export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});
export const registerSchema = z.object({
    name: z.string().min(1).max(255),
    email: z.string().email().max(255),
    password: z.string().min(8), // v1: 'required|string|min:8'
    phone: z.string().optional(),
});
export const sendResetCodeSchema = z.object({
    email: z.string().email(),
});
// v1: checkCode sends { hashed: md5(code_from_sendCode), code: user_entered_code }
export const checkResetCodeSchema = z.object({
    hashed: z.string(),
    code: z.string().min(1),
});
// v1: changePassword sends { email, emailHashed: md5(email+userId), password }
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
    thumb: z.string().nullable().optional(), // base64 image data
    status: z.number().int().optional(),
});
export const savePositionSchema = z.object({
    id: z.number().int(),
    position: z.any(), // v1: JSON position object
});
export const saveZoomSchema = z.object({
    id: z.number().int(),
    zoom: z.number(),
});
// Node schemas
// v1 distribution_shape is a single object or array with flexible fields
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
    type: z.string().optional(), // v1: "static" or "dynamic"
}).passthrough();
export const createNodeSchema = z.object({
    projectId: z.number().int(),
    parentNodeId: z.number().int().nullable().optional(), // v1: node_id
    tier: z.number().int(),
    name: z.string().min(1),
    description: z.string().nullable().optional(),
    type: z.enum(["CONSTANT", "VARIABLE"]).default("CONSTANT"),
    distributionShape: z.any().optional(), // v1: flexible JSON
    unit: z.string().nullable().optional(), // v1: unite
    formula: z.any().optional(), // v1: array of node IDs and operators
    newFormula: z.any().optional(),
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
    distributionShape: z.any().nullable().optional(),
    unit: z.string().nullable().optional(),
    formula: z.any().nullable().optional(),
    newFormula: z.any().nullable().optional(),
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
    dynamicYears: z.any().optional(),
    propagate: z.boolean().default(true),
});
export const updateScenerySchema = z.object({
    id: z.number().int(),
    years: z.record(z.string(), z.number()).optional(),
    dynamicYears: z.any().optional(),
    status: z.number().int().optional(), // v1: updateScenery also updates status
});
// Simulation schemas
// v1: saveSimulation accepts all data at once (client-side simulation)
export const runSimulationSchema = z.object({
    projectId: z.number().int(),
    name: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    steps: z.number().int().nullable().optional(),
    color: z.string().nullable().optional(),
    nodes: z.any().optional(), // v1: nodes field (node IDs)
    nodeIds: z.array(z.number().int()).optional(), // alias
    samples: z.array(z.number()).optional(),
    csvData: z.any().optional(),
    simulation: z.string().optional(), // v1: base64 chart image
});
export const updateSimulationSchema = z.object({
    id: z.number().int(),
    name: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    steps: z.number().int().nullable().optional(),
    color: z.string().nullable().optional(),
    nodes: z.any().nullable().optional(),
    samples: z.array(z.number()).nullable().optional(),
    csvData: z.any().nullable().optional(),
    operationData: z.any().nullable().optional(),
    simulation: z.string().nullable().optional(), // v1: base64 chart image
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
    sceneries: z.array(z.string()).optional(), // v1: sceneries (array of names)
    sceneriesData: z.array(z.object({
        id: z.number().int(),
        name: z.string(),
    })).optional(), // v1: sceneries_data (array with id + name)
    status: z.number().int().optional(),
    defaultYear: z.number().int().nullable().optional(),
    lineColor: z.string().nullable().optional(),
    defaultGrowth: z.number().int().nullable().optional(),
    defaultGrowthPercentage: z.number().nullable().optional(),
});
// saveSceneryNoPropagation schema - port of saveSceneryNoPropagation
export const saveSceneryNoPropagationSchema = z.object({
    data: z.array(z.object({
        nodeId: z.number().int(), // v1: node_id
        name: z.string(),
        years: z.record(z.string(), z.number()),
    })),
});
//# sourceMappingURL=schemas.js.map