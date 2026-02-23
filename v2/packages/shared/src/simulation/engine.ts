import { sampleFromDistribution } from "../distributions";
import { evaluateExpression } from "../formula/evaluator";
import { resolveDynamicYears, buildNodeMap } from "../formula/parser";
import type { NodeWithSceneries, ProjectData, Formula } from "../formula/types";
import type { SimulationConfig, SimulationResult, CsvDataRow } from "./types";

type NodeMap = Map<number, NodeWithSceneries>;

/**
 * Run a Monte Carlo simulation.
 *
 * 1. Load all project nodes once (this->projectNodes)
 * 2. Find tier-0 node
 * 3. For each iteration (j=0 to size):
 *    a. For each token in tier-0 formula:
 *       - If CONSTANT + NOT active: use node.unite value directly
 *       - If CONSTANT + active: sample from distribution_shape[0]
 *       - If VARIABLE: recursively calculate (recursiveCalculate)
 *    b. Build expression string, apply regex, evaluate
 *    c. Collect result in arrayToSee (samples)
 *    d. Track csvData per iteration with node name → value
 * 4. Save execution_time to simulation record
 * 5. Return {arrayToSee, csvData}
 */
export function runSimulation(
  config: SimulationConfig,
  nodes: NodeWithSceneries[],
  project: ProjectData,
  onProgress?: (current: number, total: number) => void
): SimulationResult {
  const startTime = Date.now();
  const nodeMap = buildNodeMap(nodes);
  const activeNodeIds = new Set(config.activeNodeIds);
  const samples: number[] = [];
  const csvData: CsvDataRow[] = [];

  const tierZeroNode = nodes.find((n) => n.tier === 0);
  if (!tierZeroNode || !tierZeroNode.formula) {
    return { samples: [], csvData: [], percentiles: {}, executionTime: 0 };
  }

  for (let j = 0; j < config.steps; j++) {
    // Track CSV data for this iteration
    const csvRow: Record<string, number> = {};

    const result = evaluateFormulaWithSamples(
      tierZeroNode.formula as Formula,
      nodeMap,
      activeNodeIds,
      csvRow,
      j
    );

    if (result !== null) {
      csvRow[tierZeroNode.name] = result;
      samples.push(result);

      csvData.push({
        iteration: j + 1,
        values: csvRow,
        result,
      });
    }

    if (onProgress && (j + 1) % 100 === 0) {
      onProgress(j + 1, config.steps);
    }
  }

  const percentiles = computePercentiles(samples);
  const executionTime = (Date.now() - startTime) / 1000;

  return { samples, csvData, percentiles, executionTime };
}

/**
 * Evaluate a formula using sampled values for active nodes.
 *
 * - integer (node ID):
 *   - type==1 (CONSTANT) && NOT active: use node.unite directly (or "0" if null)
 *   - type==1 (CONSTANT) && active: sample from distribution_shape[0]
 *   - type==2 (VARIABLE): recursiveCalculate → builds formula parts, joins and evaluates
 * - string (operator): push directly
 */
function evaluateFormulaWithSamples(
  formula: Formula,
  nodeMap: NodeMap,
  activeNodeIds: Set<number>,
  csvRow: Record<string, number>,
  iterationIndex: number,
  visited: Set<number> = new Set()
): number | null {
  const parts: string[] = [];

  for (const token of formula) {
    if (typeof token === "number") {
      const refNode = nodeMap.get(token);
      if (!refNode) {
        parts.push("0");
        continue;
      }

      if (visited.has(token)) {
        parts.push("0");
        continue;
      }

      if (refNode.type === "CONSTANT") {
        if (!activeNodeIds.has(token)) {
          const value = refNode.unit != null && refNode.unit !== ""
            ? String(refNode.unit)
            : "0";
          parts.push(value);
          csvRow[refNode.name] = parseFloat(value) || 0;
        } else {
          if (refNode.distributionShape && refNode.distributionShape.length > 0) {
            const sampledValue = sampleFromDistribution(refNode.distributionShape[0]);
            parts.push("(" + String(sampledValue) + ")");
            csvRow[refNode.name] = sampledValue;
          } else {
            const value = refNode.unit != null && refNode.unit !== ""
              ? String(refNode.unit)
              : "0";
            parts.push(value);
            csvRow[refNode.name] = parseFloat(value) || 0;
          }
        }
      } else {
        //     $formula[] = '(' . implode('', $formula2) . ')'
        if (refNode.formula && refNode.formula.length > 0) {
          visited.add(token);
          const val = evaluateFormulaWithSamples(
            refNode.formula as Formula,
            nodeMap,
            activeNodeIds,
            csvRow,
            iterationIndex,
            visited
          );
          visited.delete(token);
          parts.push("(" + (val !== null ? String(val) : "0") + ")");
          csvRow[refNode.name] = val ?? 0;
        } else {
          parts.push("0");
        }
      }
    } else {
      // String token (operator: +, -, *, /, etc.)
      parts.push(String(token));
    }
  }

  const expression = parts.join("");
  return evaluateExpression(expression);
}

/**
 * Compute percentiles [0, 10, 20, ..., 100] from a samples array.
 *
 *     $index = floor(($percentil / 100) * (count($muestras) - 1));
 *     $values[] = $muestras[$index];
 */
export function computePercentiles(
  samples: number[]
): Record<string, number> {
  if (samples.length === 0) return {};

  const sorted = [...samples].sort((a, b) => a - b);
  const percentiles: Record<string, number> = {};

  for (let p = 0; p <= 100; p += 10) {
    const index = Math.floor((p / 100) * (sorted.length - 1));
    percentiles[String(p)] = sorted[index];
  }

  return percentiles;
}
