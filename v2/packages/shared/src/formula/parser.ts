import { evaluateExpression } from "./evaluator";
import { createLogger } from "../logger";
import { isNodeRef } from "../slug";
import type {
  NodeWithSceneries,
  ProjectData,
  CalculatedScenery,
  DynamicYear,
  Formula,
  FormulaToken,
} from "./types";

const log = createLogger("shared:formula");

type NodeMap = Map<string, NodeWithSceneries>;

/** Check if a formula token is a node reference (numeric legacy ID or UUID string). */
function isNodeToken(token: FormulaToken, nodeMap: NodeMap): boolean {
  if (typeof token === "number") return true;
  return isNodeRef(token);
}

/** Get a node by token from the map — handles both numeric and string IDs. */
function getNodeByToken(token: FormulaToken, nodeMap: NodeMap): NodeWithSceneries | undefined {
  const key = String(token);
  const result = nodeMap.get(key);
  console.log(`[DBG] getNodeByToken(${token}) key="${key}" found=${!!result} mapKeys=[${[...nodeMap.keys()].join(',')}]`);
  return result;
}

/**
 * Build a Map of nodeId → NodeWithSceneries for O(1) lookups.
 */
export function buildNodeMap(nodes: NodeWithSceneries[]): NodeMap {
  const map = new Map<string, NodeWithSceneries>();
  for (const node of nodes) {
    map.set(String(node.id), node);
  }
  return map;
}

/**
 * Resolve dynamic years for a scenery.
 *
 * Dynamic year tokens:
 *   1 = node's defaultGrowthPercentage
 *   2 = project's defaultGrowthPercentage
 *   3 = scenery value at project's defaultYear
 *   4 = scenery value at previous year (year - 1)
 */
export function resolveDynamicYears(
  baseYears: Record<string, number>,
  dynamicYears: DynamicYear[] | null,
  node: NodeWithSceneries,
  project: ProjectData
): Record<string, number> {
  const years = { ...baseYears };

  if (!dynamicYears || dynamicYears.length === 0) return years;

  for (const dy of dynamicYears) {
    if (!dy.year || !dy.formula) continue;

    const year = dy.year;
    let calculo = "";
    let isEmpty = false;

    if (dy.formula.length > 0) {
      for (const item of dy.formula) {
        const formulaParts = item.formula;

        if (!formulaParts || (Array.isArray(formulaParts) && formulaParts.length === 0)) {
          isEmpty = true;
          break;
        }

        calculo = processFormulaParts(formulaParts, node, project, calculo, years, year);
      }

      if (!isEmpty) {
        calculo = applyRegularExpressions(calculo);
        const value = evaluateExpression(calculo);
        if (value !== null) {
          years[String(year)] = value;
        }
      }
    }
  }

  return years;
}

/**
 * Process formula parts for dynamic year calculation.
 */
function processFormulaParts(
  formulaParts: (number | string)[],
  node: NodeWithSceneries,
  project: ProjectData,
  calculo: string,
  years: Record<string, number>,
  currentYear: number
): string {
  let result = calculo;

  for (const value of formulaParts) {
    if (typeof value === "number") {
      switch (value) {
        case 1:
          result += String(node.defaultGrowthPercentage ?? 0);
          break;
        case 2:
          result += String(project.defaultGrowthPercentage ?? 0);
          break;
        case 3:
          if (project.defaultYear !== null) {
            result += String(years[String(project.defaultYear)] ?? 0);
          }
          break;
        case 4: {
          const prevYear = currentYear - 1;
          if (project.defaultYear !== null && project.defaultYear < prevYear) {
            result += String(years[String(prevYear)] ?? 0);
          }
          break;
        }
      }
    } else {
      result += String(value);
    }
  }

  return result;
}

/**
 * Apply regex transformations to a formula string.
 */
function applyRegularExpressions(calculo: string): string {
  let str = calculo;

  // Pattern: number immediately followed by "(" → implicit multiply
  for (let i = 0; i < 10; i++) {
    str = str.replace(/(\d)\(([^)]+)\)/g, "$1*($2)");
    str = str.replace(/\)\(/g, ")*(");
  }

  // Replace "*null" and "/null" with "*1"
  str = str.replace(/[*/]null/g, "*1");

  return str;
}

/**
 * Resolve a node formula for a specific scenery and year.
 *
 * For type VARIABLE (calculated) nodes, recursively resolves formula
 * by replacing node IDs with actual values from their sceneries.
 */
export function resolveFormulaValue(
  formula: Formula,
  sceneryName: string,
  year: string,
  nodeMap: NodeMap,
  project: ProjectData,
  visited: Set<string> = new Set()
): number | null {
  const parts: string[] = [];

  for (const token of formula) {
    if (isNodeToken(token, nodeMap)) {
      const tokenKey = String(token);
      // Token is a node ID - resolve its value
      const refNode = getNodeByToken(token, nodeMap);
      if (!refNode) {
        parts.push("0");
        continue;
      }

      if (visited.has(tokenKey)) {
        // Circular reference protection
        parts.push("0");
        continue;
      }

      if (refNode.type === "CONSTANT") {
        // Type 1: get value directly from scenery
        const scenery = refNode.sceneries.find((s) => s.name === sceneryName);
        if (scenery) {
          const resolvedYears = resolveDynamicYears(
            scenery.years,
            scenery.dynamicYears,
            refNode,
            project
          );
          const val = resolvedYears[year];
          parts.push(val !== undefined && val !== null ? String(val) : "null");
        } else {
          parts.push("null");
        }
      } else {
        // Type 2: recursively evaluate its formula
        if (refNode.formula && refNode.formula.length > 0) {
          visited.add(tokenKey);
          const val = resolveFormulaValue(
            refNode.formula as Formula,
            sceneryName,
            year,
            nodeMap,
            project,
            visited
          );
          visited.delete(tokenKey);
          parts.push(val !== null ? String(val) : "null");
        } else {
          parts.push("null");
        }
      }
    } else {
      // Token is an operator string (+, -, *, /, etc.)
      parts.push(String(token));
    }
  }

  const expression = parts.join(" ");
  log.debug("resolveFormulaValue", { formula, sceneryName, year, expression, mapSize: nodeMap.size, mapKeys: [...nodeMap.keys()], parts });
  return evaluateExpression(expression);
}

/**
 * Compute calculated values for a VARIABLE node across all sceneries and years.
 */
export function computeCalculatedValues(
  node: NodeWithSceneries,
  project: ProjectData,
  nodeMap: NodeMap
): CalculatedScenery[] {
  if (node.type !== "VARIABLE" || !node.formula || node.formula.length === 0) {
    return [];
  }

  const results: CalculatedScenery[] = [];

  for (const sceneryName of project.sceneryNames) {
    const calculatedYears: Record<string, number | null> = {};

    for (let year = project.yearFrom; year <= project.yearTo; year++) {
      const yearStr = String(year);
      const value = resolveFormulaValue(
        node.formula as Formula,
        sceneryName,
        yearStr,
        nodeMap,
        project
      );
      calculatedYears[yearStr] = value;
    }

    results.push({
      name: sceneryName,
      years: calculatedYears,
    });
  }

  return results;
}

/**
 * Resolve the "old formula" — replaces node IDs with names for display.
 */
export function resolveFormulaDisplay(
  formula: Formula | null,
  nodeMap: NodeMap
): string {
  if (!formula || formula.length === 0) return "";

  return formula
    .map((token) => {
      if (isNodeToken(token, nodeMap)) {
        const node = getNodeByToken(token, nodeMap);
        return node ? node.name : `[Node ${token}]`;
      }
      return String(token);
    })
    .join(" ");
}
