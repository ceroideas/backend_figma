export type FormulaToken = number | string;
export type Formula = FormulaToken[];
export interface NodeWithSceneries {
    id: number;
    projectId: number;
    parentNodeId: number | null;
    tier: number;
    name: string;
    description: string | null;
    type: "CONSTANT" | "VARIABLE";
    distributionShape: DistributionShape[] | null;
    unit: string | null;
    formula: Formula | null;
    newFormula: unknown | null;
    hiddenTable: boolean;
    hiddenNode: boolean;
    status: number;
    defaultYear: number | null;
    lineColor: string | null;
    defaultGrowth: number | null;
    defaultGrowthPercentage: number | null;
    sceneries: SceneryData[];
}
export interface SceneryData {
    id: number;
    nodeId: number;
    name: string;
    years: Record<string, number>;
    dynamicYears: DynamicYear[] | null;
    status: number;
}
export interface DynamicYear {
    year: number;
    formula: DynamicYearFormulaPart[];
}
export interface DynamicYearFormulaPart {
    formula: (number | string)[];
}
export interface DistributionShape {
    name: string;
    mean?: number | string;
    stDev?: number | string;
    min?: number | string;
    max?: number | string;
    mode?: number | string;
    rate?: number | string;
    lambda?: number | string;
    lamda?: number | string;
    trials?: number | string;
    probability?: number | string;
    alpha?: number | string;
    beta?: number | string;
    form?: number | string;
    scale?: number | string;
    population?: number | string;
    success?: number | string;
    type?: string;
    [key: string]: unknown;
}
export interface ProjectData {
    id: number;
    yearFrom: number;
    yearTo: number;
    sceneryNames: string[];
    defaultYear: number | null;
    defaultGrowthPercentage: number | null;
}
export interface CalculatedScenery {
    name: string;
    years: Record<string, number | null>;
}
//# sourceMappingURL=types.d.ts.map