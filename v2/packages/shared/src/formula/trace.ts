import { isNodeRef } from "../slug";
import { evaluateExpression } from "./evaluator";

export interface FormulaTraceNode {
  nodeId: string;
  nodeName: string;
  nodeType: "CONSTANT" | "VARIABLE";
  value: number;
  source: "scenery" | "distribution" | "strategy-override" | "default";
  children?: FormulaTraceNode[];
  expression?: string;
  distribution?: { name: string; params: Record<string, number> } | null;
}

export interface FormulaTrace {
  rootNodeId: string;
  rootNodeName: string;
  finalValue: number;
  expression: string;
  tree: FormulaTraceNode[];
  depth: number;
}

interface TraceNode {
  id: string;
  name: string;
  type: string;
  formula: unknown;
  distributionShape: unknown;
  sceneries: Array<{
    name: string;
    years: unknown;
  }>;
}

/**
 * Trace a formula's computation tree for explainability.
 * Returns a tree showing each referenced node, its value, and how it was resolved.
 */
export function traceFormula(
  formula: string[],
  sceneryName: string,
  year: string | number,
  nodeMap: Map<string, TraceNode>,
  _project?: unknown,
  visited: Set<string> = new Set()
): FormulaTrace {
  const yearStr = String(year);
  const tree: FormulaTraceNode[] = [];
  const exprParts: string[] = [];
  let maxDepth = 0;

  for (const token of formula) {
    if (!isNodeRef(token)) {
      exprParts.push(token);
      continue;
    }

    const node = nodeMap.get(token);
    if (!node || visited.has(token)) {
      exprParts.push("0");
      tree.push({
        nodeId: token,
        nodeName: node?.name ?? "Unknown",
        nodeType: "CONSTANT",
        value: 0,
        source: "default",
      });
      continue;
    }

    visited.add(token);

    if (node.type === "VARIABLE") {
      const childFormula = node.formula as string[] | null;
      if (childFormula && childFormula.length > 0) {
        const childTrace = traceFormula(childFormula, sceneryName, year, nodeMap, _project, visited);
        maxDepth = Math.max(maxDepth, childTrace.depth + 1);
        exprParts.push(String(childTrace.finalValue));
        tree.push({
          nodeId: node.id,
          nodeName: node.name,
          nodeType: "VARIABLE",
          value: childTrace.finalValue,
          source: "scenery",
          children: childTrace.tree,
          expression: childTrace.expression,
        });
      } else {
        exprParts.push("0");
        tree.push({
          nodeId: node.id,
          nodeName: node.name,
          nodeType: "VARIABLE",
          value: 0,
          source: "default",
        });
      }
    } else {
      // CONSTANT node — resolve from scenery
      const scenery = node.sceneries.find((s) => s.name === sceneryName);
      const years = (scenery?.years as Record<string, number>) ?? {};
      const value = years[yearStr] ?? 0;

      // Extract distribution info
      const shapes = node.distributionShape as Array<{ name: string; [k: string]: unknown }> | null;
      let distribution: { name: string; params: Record<string, number> } | null = null;
      if (shapes && shapes.length > 0) {
        const shape = shapes[0];
        const params: Record<string, number> = {};
        for (const [k, v] of Object.entries(shape)) {
          if (k !== "name" && k !== "type" && typeof v === "number") {
            params[k] = v;
          } else if (k !== "name" && k !== "type" && typeof v === "string") {
            const num = parseFloat(v);
            if (!isNaN(num) && num !== 0) params[k] = num;
          }
        }
        distribution = { name: shape.name, params };
      }

      exprParts.push(String(value));
      tree.push({
        nodeId: node.id,
        nodeName: node.name,
        nodeType: "CONSTANT",
        value,
        source: "scenery",
        distribution,
      });
    }

    visited.delete(token);
  }

  // Evaluate the expression using mathjs (sandboxed)
  let finalValue = 0;
  try {
    const expr = exprParts.join(" ");
    const result = evaluateExpression(expr);
    finalValue = result ?? 0;
    if (!isFinite(finalValue)) finalValue = 0;
  } catch {
    finalValue = 0;
  }

  return {
    rootNodeId: "",
    rootNodeName: "",
    finalValue,
    expression: exprParts.join(" "),
    tree,
    depth: maxDepth,
  };
}
