import type { NodeWithSceneries, ProjectData, CalculatedScenery, DynamicYear, Formula } from "./types";
type NodeMap = Map<number, NodeWithSceneries>;
/**
 * Build a Map of nodeId → NodeWithSceneries for O(1) lookups.
 */
export declare function buildNodeMap(nodes: NodeWithSceneries[]): NodeMap;
/**
 * Resolve dynamic years for a scenery.
 *
 * Dynamic year tokens:
 *   1 = node's defaultGrowthPercentage
 *   2 = project's defaultGrowthPercentage
 *   3 = scenery value at project's defaultYear
 *   4 = scenery value at previous year (year - 1)
 */
export declare function resolveDynamicYears(baseYears: Record<string, number>, dynamicYears: DynamicYear[] | null, node: NodeWithSceneries, project: ProjectData): Record<string, number>;
/**
 * Resolve a node formula for a specific scenery and year.
 *
 * For type VARIABLE (calculated) nodes, recursively resolves formula
 * by replacing node IDs with actual values from their sceneries.
 */
export declare function resolveFormulaValue(formula: Formula, sceneryName: string, year: string, nodeMap: NodeMap, project: ProjectData, visited?: Set<number>): number | null;
/**
 * Compute calculated values for a VARIABLE node across all sceneries and years.
 */
export declare function computeCalculatedValues(node: NodeWithSceneries, project: ProjectData, nodeMap: NodeMap): CalculatedScenery[];
/**
 * Resolve the "old formula" — replaces node IDs with names for display.
 */
export declare function resolveFormulaDisplay(formula: Formula | null, nodeMap: NodeMap): string;
export {};
//# sourceMappingURL=parser.d.ts.map