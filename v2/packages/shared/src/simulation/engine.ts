import { sampleFromDistribution } from "../distributions";
import { evaluateExpression } from "../formula/evaluator";
import { resolveDynamicYears, buildNodeMap } from "../formula/parser";
import { isNodeRef } from "../slug";
import type { NodeWithSceneries, ProjectData, Formula, DistributionShape } from "../formula/types";
import type { SimulationConfig, SimulationResult, CsvDataRow, StrategyOverrideEntry } from "./types";
import type { ConvergenceState } from "../sampling/types";
import { generateLhsMatrix } from "../sampling/lhs";
import { applyImanConover } from "../sampling/iman-conover";
import { createConvergenceTracker } from "../sampling/convergence";
import { createPRNG } from "../sampling/prng";

type NodeMap = Map<string, NodeWithSceneries>;

const DEFAULT_DISTRIBUTION: DistributionShape = {
  name: "Normal",
  mean: 0,
  stDev: 1,
  min: 0,
  max: 0,
  mode: 0,
  rate: 0,
  lamda: 0,
  trials: 0,
  probability: 0,
  form: 0,
  scale: 0,
  alpha: 0,
  beta: 0,
  success: 0,
  population: 0,
  type: "",
};

/**
 * Run a Monte Carlo simulation (original API, unchanged for backward compat).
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
  const { rng, seed } = createPRNG(config.seed);
  const nodeMap = buildNodeMap(nodes);
  const activeNodeIds = new Set(config.activeNodeIds);
  const samples: number[] = [];
  const csvData: CsvDataRow[] = [];

  const tierZeroNode = nodes.find((n) => n.tier === 0);
  if (!tierZeroNode || !tierZeroNode.formula) {
    return { samples: [], csvData: [], percentiles: {}, executionTime: 0 };
  }

  const sceneryName = config.sceneryName ?? "";
  const year = config.year ?? "";

  // Build strategy overrides map
  const strategyMap = new Map<string, StrategyOverrideEntry>();
  if (config.strategyOverrides?.length) {
    for (const o of config.strategyOverrides) {
      strategyMap.set(o.nodeId, o);
    }
  }

  for (let j = 0; j < config.steps; j++) {
    // Track CSV data for this iteration
    const csvRow: Record<string, number> = {};

    const result = evaluateFormulaWithSamples(
      tierZeroNode.formula as Formula,
      nodeMap,
      activeNodeIds,
      csvRow,
      j,
      new Set(),
      sceneryName,
      year,
      undefined,
      strategyMap,
      rng
    );

    if (result !== null) {
      csvRow[tierZeroNode.name] = result;
      samples.push(result);

      // Flat record: node names → values, plus metadata keys
      csvData.push({
        _iteration: j + 1,
        ...csvRow,
        _result: result,
      });
    }

    if (onProgress && (j + 1) % 100 === 0) {
      onProgress(j + 1, config.steps);
    }
  }

  const percentiles = computePercentiles(samples);
  const executionTime = (Date.now() - startTime) / 1000;

  return { samples, csvData, percentiles, executionTime, seed };
}

/**
 * Advanced simulation runner with LHS, Iman-Conover correlation, and auto-stop.
 *
 * Three modes:
 * - Mode A: Auto-stop MC (batched, converges to precision target)
 * - Mode B: Fixed LHS (optionally with Iman-Conover correlation)
 * - Mode C: Standard MC (delegates to runSimulation)
 */
export function runSimulationAdvanced(
  config: SimulationConfig,
  nodes: NodeWithSceneries[],
  project: ProjectData,
  onProgress?: (current: number, total: number, convergence?: ConvergenceState) => void
): SimulationResult {
  const method = config.sampling?.method ?? "mc";

  // Mode C: Standard MC (no advanced features)
  if (method === "mc" && !config.autoStop?.enabled) {
    return runSimulation(config, nodes, project, onProgress);
  }

  const startTime = Date.now();
  const { rng, seed } = createPRNG(config.seed);
  const nodeMap = buildNodeMap(nodes);
  const activeNodeIds = new Set(config.activeNodeIds);

  const tierZeroNode = nodes.find((n) => n.tier === 0);
  if (!tierZeroNode || !tierZeroNode.formula) {
    return { samples: [], csvData: [], percentiles: {}, executionTime: 0 };
  }

  const sceneryName = config.sceneryName ?? "";
  const year = config.year ?? "";

  // Mode A: Auto-stop MC (batched)
  if (method === "mc" && config.autoStop?.enabled) {
    return runAutoStopMC(
      config, nodeMap, activeNodeIds, tierZeroNode,
      sceneryName, year, startTime, rng, seed, onProgress
    );
  }

  // Mode B: LHS (optionally correlated)
  return runLHS(
    config, nodes, nodeMap, activeNodeIds, tierZeroNode,
    sceneryName, year, startTime, method, rng, seed, onProgress
  );
}

/**
 * Mode A: Auto-stop Monte Carlo.
 * Runs in batches, checking convergence after each batch.
 */
function runAutoStopMC(
  config: SimulationConfig,
  nodeMap: NodeMap,
  activeNodeIds: Set<string>,
  tierZeroNode: NodeWithSceneries,
  sceneryName: string,
  year: string,
  startTime: number,
  rng: () => number,
  seed: string,
  onProgress?: (current: number, total: number, convergence?: ConvergenceState) => void
): SimulationResult {
  const autoStop = config.autoStop!;
  const tracker = createConvergenceTracker(autoStop);
  const samples: number[] = [];
  const csvData: CsvDataRow[] = [];
  let n = 0;
  let convergenceState: ConvergenceState | undefined;

  // Build strategy overrides map
  const strategyMap = new Map<string, StrategyOverrideEntry>();
  if (config.strategyOverrides?.length) {
    for (const o of config.strategyOverrides) {
      strategyMap.set(o.nodeId, o);
    }
  }

  while (n < autoStop.maxIterations) {
    const batchSamples: number[] = [];
    const batchEnd = Math.min(n + autoStop.batchSize, autoStop.maxIterations);

    for (let j = n; j < batchEnd; j++) {
      const csvRow: Record<string, number> = {};
      const result = evaluateFormulaWithSamples(
        tierZeroNode.formula as Formula,
        nodeMap,
        activeNodeIds,
        csvRow,
        j,
        new Set(),
        sceneryName,
        year,
        undefined,
        strategyMap,
        rng
      );

      if (result !== null) {
        csvRow[tierZeroNode.name] = result;
        samples.push(result);
        batchSamples.push(result);
        csvData.push({ _iteration: j + 1, ...csvRow, _result: result });
      }
    }

    n = batchEnd;

    // Check convergence
    const state = tracker.addBatch(batchSamples);
    convergenceState = state;

    if (onProgress) {
      onProgress(n, state.estimatedN ?? autoStop.maxIterations, state);
    }

    if (state.converged && n >= autoStop.minIterations) {
      break;
    }
  }

  const percentiles = computePercentiles(samples);
  const executionTime = (Date.now() - startTime) / 1000;

  return {
    samples,
    csvData,
    percentiles,
    executionTime,
    convergence: convergenceState,
    samplingMethod: "mc",
    seed,
  };
}

/**
 * Mode B: Latin Hypercube Sampling (optionally with Iman-Conover correlation).
 */
function runLHS(
  config: SimulationConfig,
  nodes: NodeWithSceneries[],
  nodeMap: NodeMap,
  activeNodeIds: Set<string>,
  tierZeroNode: NodeWithSceneries,
  sceneryName: string,
  year: string,
  startTime: number,
  method: string,
  rng: () => number,
  seed: string,
  onProgress?: (current: number, total: number, convergence?: ConvergenceState) => void
): SimulationResult {
  const samples: number[] = [];
  const csvData: CsvDataRow[] = [];

  // Collect active node distribution configs for LHS
  const lhsConfigs: { nodeId: string; distribution: DistributionShape }[] = [];
  for (const nodeId of activeNodeIds) {
    const node = nodeMap.get(nodeId);
    if (node?.type === "CONSTANT") {
      const dist = node.distributionShape?.length
        ? node.distributionShape[0]
        : DEFAULT_DISTRIBUTION;
      lhsConfigs.push({ nodeId, distribution: dist });
    }
  }

  if (lhsConfigs.length === 0) {
    // No active nodes with distributions — fall back to standard MC
    return runSimulation(config, nodes, { ...config } as any, onProgress as any);
  }

  // Generate LHS matrix
  let { matrix, nodeColumnMap } = generateLhsMatrix(config.steps, lhsConfigs, rng);

  // Apply Iman-Conover if correlated method and correlation matrix provided
  if (method === "lhs-correlated" && config.sampling?.correlationMatrix) {
    const targetCorr = config.sampling.correlationMatrix;
    const corrNodeIds = config.sampling.correlationNodeIds;

    if (corrNodeIds) {
      // Reorder correlation matrix to match LHS column ordering
      const reorderedCorr = reorderCorrelationMatrix(
        targetCorr,
        corrNodeIds,
        lhsConfigs.map((c) => c.nodeId),
        nodeColumnMap
      );
      matrix = applyImanConover(matrix, reorderedCorr, rng);
    } else {
      matrix = applyImanConover(matrix, targetCorr, rng);
    }
  }

  // Build strategy overrides map
  const strategyMap = new Map<string, StrategyOverrideEntry>();
  if (config.strategyOverrides?.length) {
    for (const o of config.strategyOverrides) {
      strategyMap.set(o.nodeId, o);
    }
  }

  // Run iterations using pre-sampled values
  for (let j = 0; j < config.steps; j++) {
    const csvRow: Record<string, number> = {};

    // Build pre-sampled map for this iteration
    const presampledValues = new Map<string, number>();
    for (const [nodeId, colIdx] of nodeColumnMap) {
      presampledValues.set(nodeId, matrix[j][colIdx]);
    }

    const result = evaluateFormulaWithSamples(
      tierZeroNode.formula as Formula,
      nodeMap,
      activeNodeIds,
      csvRow,
      j,
      new Set(),
      sceneryName,
      year,
      presampledValues,
      strategyMap,
      rng
    );

    if (result !== null) {
      csvRow[tierZeroNode.name] = result;
      samples.push(result);
      csvData.push({ _iteration: j + 1, ...csvRow, _result: result });
    }

    if (onProgress && (j + 1) % 100 === 0) {
      onProgress(j + 1, config.steps);
    }
  }

  const percentiles = computePercentiles(samples);
  const executionTime = (Date.now() - startTime) / 1000;

  return {
    samples,
    csvData,
    percentiles,
    executionTime,
    samplingMethod: method === "lhs-correlated" ? "lhs-correlated" : "lhs",
    seed,
  };
}

/**
 * Reorder a correlation matrix from UI node order to LHS column order.
 */
function reorderCorrelationMatrix(
  inputCorr: number[][],
  inputNodeIds: string[],
  lhsNodeIds: string[],
  nodeColumnMap: Map<string, number>
): number[][] {
  const k = lhsNodeIds.length;
  const result: number[][] = Array.from({ length: k }, () => new Array(k).fill(0));

  // Build mapping: inputNodeId → input index
  const inputIdxMap = new Map<string, number>();
  inputNodeIds.forEach((id, idx) => inputIdxMap.set(id, idx));

  for (let i = 0; i < k; i++) {
    result[i][i] = 1;
    const iInput = inputIdxMap.get(lhsNodeIds[i]);
    for (let j = i + 1; j < k; j++) {
      const jInput = inputIdxMap.get(lhsNodeIds[j]);
      if (iInput !== undefined && jInput !== undefined &&
          iInput < inputCorr.length && jInput < inputCorr.length) {
        result[i][j] = inputCorr[iInput][jInput];
        result[j][i] = inputCorr[iInput][jInput];
      }
    }
  }

  return result;
}

/**
 * Apply a strategy override to a base value.
 * - absolute: base + changeValue
 * - percentage: base * (1 + changeValue / 100)
 * - override: replaces with changeValue
 */
function applyStrategyOverride(
  baseValue: number,
  override: StrategyOverrideEntry,
  year?: string
): number {
  // If the override has year-specific values, use those instead
  if (year && override.years && override.years[year] !== undefined) {
    return override.years[year];
  }
  switch (override.changeType) {
    case "absolute":
      return baseValue + override.changeValue;
    case "percentage":
      return baseValue * (1 + override.changeValue / 100);
    case "override":
      return override.changeValue;
    default:
      return baseValue;
  }
}

/**
 * Look up a CONSTANT node's value from scenery data for a given scenario + year.
 * Falls back to node.unit if no matching scenery or year entry is found.
 */
function resolveConstantValue(
  node: NodeWithSceneries,
  sceneryName: string,
  year: string
): string {
  if (sceneryName && year && node.sceneries?.length) {
    const scenery = node.sceneries.find((s) => s.name === sceneryName);
    if (scenery && scenery.years) {
      const yearVal = scenery.years[year];
      if (yearVal != null) {
        return String(yearVal);
      }
    }
  }
  // Fallback to node.unit (the "default" value)
  return node.unit != null && node.unit !== "" ? String(node.unit) : "0";
}

/**
 * Evaluate a formula using sampled values for active nodes.
 *
 * - UUID string (node ID):
 *   - type==CONSTANT && NOT active: use node.unite directly (or "0" if null)
 *   - type==CONSTANT && active: sample from distribution_shape[0]
 *     (or use presampledValues if provided)
 *   - type==VARIABLE: recursiveCalculate → builds formula parts, joins and evaluates
 * - other string (operator): push directly
 *
 * @param presampledValues - Optional map of nodeId → pre-sampled domain value (from LHS)
 */
function evaluateFormulaWithSamples(
  formula: Formula,
  nodeMap: NodeMap,
  activeNodeIds: Set<string>,
  csvRow: Record<string, number>,
  iterationIndex: number,
  visited: Set<string> = new Set(),
  sceneryName: string = "",
  year: string = "",
  presampledValues?: Map<string, number>,
  strategyOverrides?: Map<string, StrategyOverrideEntry>,
  rng: () => number = Math.random
): number | null {
  const parts: string[] = [];

  for (const token of formula) {
    if (isNodeRef(token)) {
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
          // Look up value from the matching scenery + year, fallback to node.unit
          const value = resolveConstantValue(refNode, sceneryName, year);
          let numValue = parseFloat(value) || 0;
          // Apply strategy override if present (only for inactive constant nodes)
          const override = strategyOverrides?.get(token);
          if (override) {
            numValue = applyStrategyOverride(numValue, override, year);
          }
          parts.push(String(numValue));
          csvRow[refNode.name] = numValue;
        } else {
          const dist = refNode.distributionShape?.length
            ? refNode.distributionShape[0]
            : DEFAULT_DISTRIBUTION;
          // Use pre-sampled value if available (LHS), otherwise sample fresh (MC)
          const sampledValue = presampledValues?.get(token)
            ?? sampleFromDistribution(dist, rng);
          parts.push("(" + String(sampledValue) + ")");
          csvRow[refNode.name] = sampledValue;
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
            visited,
            sceneryName,
            year,
            presampledValues,
            strategyOverrides,
            rng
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
