import { z } from "zod";
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const registerSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    password: string;
    phone?: string | undefined;
}, {
    name: string;
    email: string;
    password: string;
    phone?: string | undefined;
}>;
export declare const sendResetCodeSchema: z.ZodObject<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
}, {
    email: string;
}>;
export declare const checkResetCodeSchema: z.ZodObject<{
    hashed: z.ZodString;
    code: z.ZodString;
}, "strip", z.ZodTypeAny, {
    code: string;
    hashed: string;
}, {
    code: string;
    hashed: string;
}>;
export declare const resetPasswordSchema: z.ZodObject<{
    email: z.ZodString;
    emailHashed: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
    emailHashed: string;
}, {
    email: string;
    password: string;
    emailHashed: string;
}>;
export declare const createProjectSchema: z.ZodObject<{
    name: z.ZodString;
    yearFrom: z.ZodNumber;
    yearTo: z.ZodNumber;
    sceneryNames: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    defaultYear: z.ZodOptional<z.ZodNumber>;
    lineColor: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    defaultGrowth: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    defaultGrowthPercentage: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    yearFrom: number;
    yearTo: number;
    sceneryNames: string[];
    defaultYear?: number | undefined;
    lineColor?: string | null | undefined;
    defaultGrowth?: number | null | undefined;
    defaultGrowthPercentage?: number | null | undefined;
}, {
    name: string;
    yearFrom: number;
    yearTo: number;
    sceneryNames?: string[] | undefined;
    defaultYear?: number | undefined;
    lineColor?: string | null | undefined;
    defaultGrowth?: number | null | undefined;
    defaultGrowthPercentage?: number | null | undefined;
}>;
export declare const updateProjectSchema: z.ZodObject<{
    id: z.ZodNumber;
    name: z.ZodOptional<z.ZodString>;
    yearFrom: z.ZodOptional<z.ZodNumber>;
    yearTo: z.ZodOptional<z.ZodNumber>;
    sceneryNames: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    defaultYear: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    lineColor: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    defaultGrowth: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    defaultGrowthPercentage: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    thumb: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    status: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    id: number;
    name?: string | undefined;
    yearFrom?: number | undefined;
    yearTo?: number | undefined;
    sceneryNames?: string[] | undefined;
    status?: number | undefined;
    defaultYear?: number | null | undefined;
    lineColor?: string | null | undefined;
    defaultGrowth?: number | null | undefined;
    defaultGrowthPercentage?: number | null | undefined;
    thumb?: string | null | undefined;
}, {
    id: number;
    name?: string | undefined;
    yearFrom?: number | undefined;
    yearTo?: number | undefined;
    sceneryNames?: string[] | undefined;
    status?: number | undefined;
    defaultYear?: number | null | undefined;
    lineColor?: string | null | undefined;
    defaultGrowth?: number | null | undefined;
    defaultGrowthPercentage?: number | null | undefined;
    thumb?: string | null | undefined;
}>;
export declare const savePositionSchema: z.ZodObject<{
    id: z.ZodNumber;
    position: z.ZodAny;
}, "strip", z.ZodTypeAny, {
    id: number;
    position?: any;
}, {
    id: number;
    position?: any;
}>;
export declare const saveZoomSchema: z.ZodObject<{
    id: z.ZodNumber;
    zoom: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    id: number;
    zoom: number;
}, {
    id: number;
    zoom: number;
}>;
export declare const distributionConfigSchema: z.ZodObject<{
    name: z.ZodString;
    mean: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    stDev: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    min: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    max: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    mode: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    rate: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    lambda: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    trials: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    probability: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    alpha: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    beta: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    form: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    scale: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    population: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    success: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    type: z.ZodOptional<z.ZodString>;
}, "passthrough", z.ZodTypeAny, z.objectOutputType<{
    name: z.ZodString;
    mean: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    stDev: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    min: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    max: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    mode: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    rate: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    lambda: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    trials: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    probability: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    alpha: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    beta: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    form: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    scale: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    population: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    success: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    type: z.ZodOptional<z.ZodString>;
}, z.ZodTypeAny, "passthrough">, z.objectInputType<{
    name: z.ZodString;
    mean: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    stDev: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    min: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    max: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    mode: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    rate: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    lambda: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    trials: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    probability: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    alpha: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    beta: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    form: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    scale: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    population: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    success: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodString]>>;
    type: z.ZodOptional<z.ZodString>;
}, z.ZodTypeAny, "passthrough">>;
export declare const createNodeSchema: z.ZodObject<{
    projectId: z.ZodNumber;
    parentNodeId: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    tier: z.ZodNumber;
    name: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    type: z.ZodDefault<z.ZodEnum<["CONSTANT", "VARIABLE"]>>;
    distributionShape: z.ZodOptional<z.ZodAny>;
    unit: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    formula: z.ZodOptional<z.ZodAny>;
    newFormula: z.ZodOptional<z.ZodAny>;
    hiddenTable: z.ZodDefault<z.ZodBoolean>;
    hiddenNode: z.ZodDefault<z.ZodBoolean>;
    defaultYear: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    lineColor: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    defaultGrowth: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    defaultGrowthPercentage: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    projectId: number;
    tier: number;
    type: "CONSTANT" | "VARIABLE";
    hiddenTable: boolean;
    hiddenNode: boolean;
    defaultYear?: number | null | undefined;
    lineColor?: string | null | undefined;
    defaultGrowth?: number | null | undefined;
    defaultGrowthPercentage?: number | null | undefined;
    parentNodeId?: number | null | undefined;
    description?: string | null | undefined;
    distributionShape?: any;
    unit?: string | null | undefined;
    formula?: any;
    newFormula?: any;
}, {
    name: string;
    projectId: number;
    tier: number;
    defaultYear?: number | null | undefined;
    lineColor?: string | null | undefined;
    defaultGrowth?: number | null | undefined;
    defaultGrowthPercentage?: number | null | undefined;
    parentNodeId?: number | null | undefined;
    description?: string | null | undefined;
    type?: "CONSTANT" | "VARIABLE" | undefined;
    distributionShape?: any;
    unit?: string | null | undefined;
    formula?: any;
    newFormula?: any;
    hiddenTable?: boolean | undefined;
    hiddenNode?: boolean | undefined;
}>;
export declare const updateNodeSchema: z.ZodObject<{
    id: z.ZodNumber;
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    type: z.ZodOptional<z.ZodEnum<["CONSTANT", "VARIABLE"]>>;
    distributionShape: z.ZodOptional<z.ZodNullable<z.ZodAny>>;
    unit: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    formula: z.ZodOptional<z.ZodNullable<z.ZodAny>>;
    newFormula: z.ZodOptional<z.ZodNullable<z.ZodAny>>;
    hiddenTable: z.ZodOptional<z.ZodBoolean>;
    hiddenNode: z.ZodOptional<z.ZodBoolean>;
    status: z.ZodOptional<z.ZodNumber>;
    defaultYear: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    lineColor: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    defaultGrowth: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    defaultGrowthPercentage: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    id: number;
    name?: string | undefined;
    status?: number | undefined;
    defaultYear?: number | null | undefined;
    lineColor?: string | null | undefined;
    defaultGrowth?: number | null | undefined;
    defaultGrowthPercentage?: number | null | undefined;
    description?: string | null | undefined;
    type?: "CONSTANT" | "VARIABLE" | undefined;
    distributionShape?: any;
    unit?: string | null | undefined;
    formula?: any;
    newFormula?: any;
    hiddenTable?: boolean | undefined;
    hiddenNode?: boolean | undefined;
}, {
    id: number;
    name?: string | undefined;
    status?: number | undefined;
    defaultYear?: number | null | undefined;
    lineColor?: string | null | undefined;
    defaultGrowth?: number | null | undefined;
    defaultGrowthPercentage?: number | null | undefined;
    description?: string | null | undefined;
    type?: "CONSTANT" | "VARIABLE" | undefined;
    distributionShape?: any;
    unit?: string | null | undefined;
    formula?: any;
    newFormula?: any;
    hiddenTable?: boolean | undefined;
    hiddenNode?: boolean | undefined;
}>;
export declare const createScenerySchema: z.ZodObject<{
    nodeId: z.ZodNumber;
    name: z.ZodString;
    years: z.ZodRecord<z.ZodString, z.ZodNumber>;
    dynamicYears: z.ZodOptional<z.ZodAny>;
    propagate: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name: string;
    nodeId: number;
    years: Record<string, number>;
    propagate: boolean;
    dynamicYears?: any;
}, {
    name: string;
    nodeId: number;
    years: Record<string, number>;
    dynamicYears?: any;
    propagate?: boolean | undefined;
}>;
export declare const updateScenerySchema: z.ZodObject<{
    id: z.ZodNumber;
    years: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
    dynamicYears: z.ZodOptional<z.ZodAny>;
    status: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    id: number;
    status?: number | undefined;
    years?: Record<string, number> | undefined;
    dynamicYears?: any;
}, {
    id: number;
    status?: number | undefined;
    years?: Record<string, number> | undefined;
    dynamicYears?: any;
}>;
export declare const runSimulationSchema: z.ZodObject<{
    projectId: z.ZodNumber;
    name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    steps: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    color: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    nodes: z.ZodOptional<z.ZodAny>;
    nodeIds: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
    samples: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
    csvData: z.ZodOptional<z.ZodAny>;
    simulation: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    projectId: number;
    name?: string | null | undefined;
    nodes?: any;
    simulation?: string | undefined;
    description?: string | null | undefined;
    steps?: number | null | undefined;
    color?: string | null | undefined;
    samples?: number[] | undefined;
    csvData?: any;
    nodeIds?: number[] | undefined;
}, {
    projectId: number;
    name?: string | null | undefined;
    nodes?: any;
    simulation?: string | undefined;
    description?: string | null | undefined;
    steps?: number | null | undefined;
    color?: string | null | undefined;
    samples?: number[] | undefined;
    csvData?: any;
    nodeIds?: number[] | undefined;
}>;
export declare const updateSimulationSchema: z.ZodObject<{
    id: z.ZodNumber;
    name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    steps: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    color: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    nodes: z.ZodOptional<z.ZodNullable<z.ZodAny>>;
    samples: z.ZodOptional<z.ZodNullable<z.ZodArray<z.ZodNumber, "many">>>;
    csvData: z.ZodOptional<z.ZodNullable<z.ZodAny>>;
    operationData: z.ZodOptional<z.ZodNullable<z.ZodAny>>;
    simulation: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    chartImage: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    id: number;
    name?: string | null | undefined;
    nodes?: any;
    simulation?: string | null | undefined;
    description?: string | null | undefined;
    steps?: number | null | undefined;
    color?: string | null | undefined;
    samples?: number[] | null | undefined;
    chartImage?: string | null | undefined;
    csvData?: any;
    operationData?: any;
}, {
    id: number;
    name?: string | null | undefined;
    nodes?: any;
    simulation?: string | null | undefined;
    description?: string | null | undefined;
    steps?: number | null | undefined;
    color?: string | null | undefined;
    samples?: number[] | null | undefined;
    chartImage?: string | null | undefined;
    csvData?: any;
    operationData?: any;
}>;
export declare const evaluateExpressionSchema: z.ZodObject<{
    expression: z.ZodString;
}, "strip", z.ZodTypeAny, {
    expression: string;
}, {
    expression: string;
}>;
export declare const evaluateBatchSchema: z.ZodObject<{
    expressions: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    expressions: string[];
}, {
    expressions: string[];
}>;
export declare const updateUserSchema: z.ZodObject<{
    id: z.ZodNumber;
    name: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    isAdmin: z.ZodOptional<z.ZodBoolean>;
    isEnabled: z.ZodOptional<z.ZodBoolean>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    id: number;
    name?: string | undefined;
    email?: string | undefined;
    isAdmin?: boolean | undefined;
    isEnabled?: boolean | undefined;
    phone?: string | null | undefined;
}, {
    id: number;
    name?: string | undefined;
    email?: string | undefined;
    isAdmin?: boolean | undefined;
    isEnabled?: boolean | undefined;
    phone?: string | null | undefined;
}>;
export declare const adminListSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    perPage: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    page: number;
    perPage: number;
    search?: string | undefined;
}, {
    search?: string | undefined;
    page?: number | undefined;
    perPage?: number | undefined;
}>;
export declare const adminStatsDateSchema: z.ZodObject<{
    year: z.ZodNumber;
    month: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    year: number;
    month: number;
}, {
    year: number;
    month: number;
}>;
export declare const updateAllProjectSchema: z.ZodObject<{
    id: z.ZodNumber;
    name: z.ZodOptional<z.ZodString>;
    yearFrom: z.ZodOptional<z.ZodNumber>;
    yearTo: z.ZodOptional<z.ZodNumber>;
    sceneries: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    sceneriesData: z.ZodOptional<z.ZodArray<z.ZodObject<{
        id: z.ZodNumber;
        name: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        name: string;
        id: number;
    }, {
        name: string;
        id: number;
    }>, "many">>;
    status: z.ZodOptional<z.ZodNumber>;
    defaultYear: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    lineColor: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    defaultGrowth: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    defaultGrowthPercentage: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    id: number;
    name?: string | undefined;
    yearFrom?: number | undefined;
    yearTo?: number | undefined;
    status?: number | undefined;
    defaultYear?: number | null | undefined;
    lineColor?: string | null | undefined;
    defaultGrowth?: number | null | undefined;
    defaultGrowthPercentage?: number | null | undefined;
    sceneries?: string[] | undefined;
    sceneriesData?: {
        name: string;
        id: number;
    }[] | undefined;
}, {
    id: number;
    name?: string | undefined;
    yearFrom?: number | undefined;
    yearTo?: number | undefined;
    status?: number | undefined;
    defaultYear?: number | null | undefined;
    lineColor?: string | null | undefined;
    defaultGrowth?: number | null | undefined;
    defaultGrowthPercentage?: number | null | undefined;
    sceneries?: string[] | undefined;
    sceneriesData?: {
        name: string;
        id: number;
    }[] | undefined;
}>;
export declare const saveSceneryNoPropagationSchema: z.ZodObject<{
    data: z.ZodArray<z.ZodObject<{
        nodeId: z.ZodNumber;
        name: z.ZodString;
        years: z.ZodRecord<z.ZodString, z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        nodeId: number;
        years: Record<string, number>;
    }, {
        name: string;
        nodeId: number;
        years: Record<string, number>;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    data: {
        name: string;
        nodeId: number;
        years: Record<string, number>;
    }[];
}, {
    data: {
        name: string;
        nodeId: number;
        years: Record<string, number>;
    }[];
}>;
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
//# sourceMappingURL=schemas.d.ts.map