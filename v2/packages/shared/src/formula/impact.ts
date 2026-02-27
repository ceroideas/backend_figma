import { evaluateExpression } from "./evaluator";
import { resolveFormulaValue, resolveDynamicYears, buildNodeMap } from "./parser";
import { isNodeRef } from "../slug";
import type { NodeWithSceneries, ProjectData, Formula, FormulaToken } from "./types";

type NodeMap = Map<string, NodeWithSceneries>;

export interface NodeImpact {
  nodeId: string;
  name: string;
  letter: string;
  oldValue: number;
  newValue: number;
  impact: number;
  tier: number;
  percentage: number;
}

/** Check if a formula token is a node reference. */
function isNodeToken(token: FormulaToken): boolean {
  if (typeof token === "number") return true;
  return isNodeRef(token);
}

export function getNodeValue(
  node: NodeWithSceneries,
  sceneryName: string,
  year: string,
  nodeMap: NodeMap,
  project: ProjectData
): number {
  if (node.type === "CONSTANT") {
    const scenery = node.sceneries.find((s) => s.name === sceneryName);
    if (!scenery) return 0;
    const resolved = resolveDynamicYears(scenery.years, scenery.dynamicYears, node, project);
    return resolved[year] ?? 0;
  } else {
    if (!node.formula || node.formula.length === 0) return 0;
    const val = resolveFormulaValue(
      node.formula as Formula,
      sceneryName,
      year,
      nodeMap,
      project
    );
    return val ?? 0;
  }
}

export function calculateTier0WithOverride(
  tier0: NodeWithSceneries,
  overrideNodeId: string,
  overrideValue: number,
  sceneryName: string,
  year: string,
  nodeMap: NodeMap,
  project: ProjectData
): number {
  if (!tier0.formula || tier0.formula.length === 0) return 0;

  const parts: string[] = [];
  for (const token of tier0.formula as Formula) {
    if (isNodeToken(token)) {
      const tokenKey = String(token);
      if (tokenKey === overrideNodeId) {
        parts.push(String(overrideValue));
      } else {
        const refNode = nodeMap.get(tokenKey);
        if (!refNode) {
          parts.push("0");
          continue;
        }
        const val = getNodeValue(refNode, sceneryName, year, nodeMap, project);
        parts.push(String(val));
      }
    } else {
      parts.push(String(token));
    }
  }

  return evaluateExpression(parts.join("")) ?? 0;
}

export function classifyFormulaOperators(formula: Formula): "sum-only" | "subtract-only" | "multiply" | "divide" | "mixed" {
  const operators: string[] = [];
  for (const token of formula) {
    if (typeof token === "string" && ["+", "-", "*", "/"].includes(token)) {
      operators.push(token);
    }
  }
  if (operators.length === 0) return "sum-only";
  const unique = new Set(operators);
  if (unique.size === 1) {
    if (unique.has("+")) return "sum-only";
    if (unique.has("-")) return "subtract-only";
    if (unique.has("*")) return "multiply";
    if (unique.has("/")) return "divide";
  }
  const hasAdd = operators.includes("+") || operators.includes("-");
  const hasMul = operators.includes("*");
  const hasDiv = operators.includes("/");
  if (hasMul && !hasAdd && !hasDiv) return "multiply";
  if (hasDiv && !hasAdd && !hasMul) return "divide";
  return "mixed";
}

export function calculateMultiplyImpacts(
  variableData: Array<{ nodeId: string; name: string; letter: string; oldValue: number; newValue: number; tier: number }>,
  tier0OldVal: number
): NodeImpact[] {
  const n = variableData.length;
  if (n === 0) return [];

  const directImpacts: number[] = variableData.map((v, i) => {
    const change = v.newValue - v.oldValue;
    let baseProduct = 1;
    for (let j = 0; j < n; j++) {
      if (j !== i) baseProduct *= variableData[j].oldValue;
    }
    return change * baseProduct;
  });

  function calculateInteractions(indices: number[]): number {
    if (indices.length < 2) return 0;
    const changes = indices.map((i) => variableData[i].newValue - variableData[i].oldValue);
    let changeProduct = 1;
    for (const c of changes) changeProduct *= c;
    let baseProduct = 1;
    for (let j = 0; j < n; j++) {
      if (!indices.includes(j)) baseProduct *= variableData[j].oldValue;
    }
    return changeProduct * baseProduct;
  }

  const interactionTotal = (() => {
    let total = 0;
    for (let size = 2; size <= n; size++) {
      const combos = getCombinations(n, size);
      for (const combo of combos) {
        total += calculateInteractions(combo);
      }
    }
    return total;
  })();

  const totalDirectImpact = directImpacts.reduce((a, b) => a + b, 0);
  const totalDiff = totalDirectImpact + interactionTotal;

  return variableData.map((v, i) => {
    const impact = directImpacts[i];
    const interactionShare = totalDirectImpact !== 0
      ? (Math.abs(impact) / Math.abs(totalDirectImpact)) * interactionTotal
      : interactionTotal / n;
    const finalImpact = impact + interactionShare;
    const pct = totalDiff !== 0 ? (finalImpact / totalDiff) * 100 : 0;

    return {
      nodeId: v.nodeId,
      name: v.name,
      letter: v.letter,
      oldValue: v.oldValue,
      newValue: v.newValue,
      impact: finalImpact,
      tier: v.tier,
      percentage: pct,
    };
  });
}

export function calculateDivideImpacts(
  variableData: Array<{ nodeId: string; name: string; letter: string; oldValue: number; newValue: number; tier: number }>,
  formula: Formula,
  tier0OldVal: number,
  tier0NewVal: number,
  nodeMap: NodeMap,
  sceneryName: string,
  year1: string,
  year2: string,
  project: ProjectData
): NodeImpact[] {
  const totalDiff = tier0NewVal - tier0OldVal;
  const tier0 = [...nodeMap.values()].find((n) => n.tier === 0);
  if (!tier0) return [];

  return variableData.map((v) => {
    const tier0WithNew = calculateTier0WithOverride(
      tier0, v.nodeId, v.newValue, sceneryName, year1, nodeMap, project
    );
    const impact = tier0WithNew - tier0OldVal;
    const pct = totalDiff !== 0 ? (impact / totalDiff) * 100 : 0;
    return {
      nodeId: v.nodeId,
      name: v.name,
      letter: v.letter,
      oldValue: v.oldValue,
      newValue: v.newValue,
      impact,
      tier: v.tier,
      percentage: pct,
    };
  });
}

/**
 * Calculates tier-0 value when a single node (at any tier depth) has its value overridden.
 * Works by temporarily replacing the target node in the nodeMap as a CONSTANT with the override value,
 * then recursively evaluating tier-0 so the change propagates through intermediate VARIABLE nodes.
 */
export function calculateDeepNodeImpact(
  tier0: NodeWithSceneries,
  targetNodeId: string,
  targetNewValue: number,
  sceneryName: string,
  year: string,
  nodeMap: NodeMap,
  project: ProjectData
): number {
  const originalNode = nodeMap.get(targetNodeId);
  if (!originalNode) return getNodeValue(tier0, sceneryName, year, nodeMap, project);

  // Create a modified nodeMap where the target node is overridden as a CONSTANT
  const modifiedMap = new Map(nodeMap);
  const overriddenNode: NodeWithSceneries = {
    ...originalNode,
    type: "CONSTANT",
    formula: null,
    sceneries: [{
      id: "override",
      nodeId: originalNode.id,
      name: sceneryName,
      years: { [year]: targetNewValue } as Record<string, number>,
      dynamicYears: null,
      status: 1,
    }],
  };
  modifiedMap.set(targetNodeId, overriddenNode);

  return getNodeValue(tier0, sceneryName, year, modifiedMap, project);
}

export function getCombinations(n: number, k: number): number[][] {
  const result: number[][] = [];
  function helper(start: number, combo: number[]) {
    if (combo.length === k) { result.push([...combo]); return; }
    for (let i = start; i < n; i++) {
      combo.push(i);
      helper(i + 1, combo);
      combo.pop();
    }
  }
  helper(0, []);
  return result;
}
