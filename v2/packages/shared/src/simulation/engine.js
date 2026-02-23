import { sampleFromDistribution } from "../distributions";
import { evaluateExpression } from "../formula/evaluator";
import { buildNodeMap } from "../formula/parser";
/**
 * Run a Monte Carlo simulation.
 * Port of ShapesController::generateSimulation().
 *
 * v1 flow:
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
export function runSimulation(config, nodes, project, onProgress) {
    const startTime = Date.now();
    const nodeMap = buildNodeMap(nodes);
    const activeNodeIds = new Set(config.activeNodeIds);
    const samples = [];
    const csvData = [];
    // v1: $tierCero = Node::where(['project_id' => $project_id, 'tier' => 0])->first();
    const tierZeroNode = nodes.find((n) => n.tier === 0);
    if (!tierZeroNode || !tierZeroNode.formula) {
        return { samples: [], csvData: [], percentiles: {}, executionTime: 0 };
    }
    // v1: for ($j = 0; $j < $this->simulationNumber; $j++)
    for (let j = 0; j < config.steps; j++) {
        // Track CSV data for this iteration
        const csvRow = {};
        // v1: Evaluate tier-0 formula
        const result = evaluateFormulaWithSamples(tierZeroNode.formula, nodeMap, activeNodeIds, csvRow, j);
        if (result !== null) {
            // v1: csvData[j] = [..., tierCero->name => operation]
            csvRow[tierZeroNode.name] = result;
            samples.push(result);
            csvData.push({
                iteration: j + 1,
                values: csvRow,
                result,
            });
        }
        // v1: no explicit progress callback, but we add one for SSE support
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
 * Port of ShapesController::recursiveCalculate() + generateSimulation() inner loop.
 *
 * v1 logic per formula token:
 * - integer (node ID):
 *   - type==1 (CONSTANT) && NOT active: use node.unite directly (or "0" if null)
 *   - type==1 (CONSTANT) && active: sample from distribution_shape[0]
 *   - type==2 (VARIABLE): recursiveCalculate → builds formula parts, joins and evaluates
 * - string (operator): push directly
 */
function evaluateFormulaWithSamples(formula, nodeMap, activeNodeIds, csvRow, iterationIndex, visited = new Set()) {
    const parts = [];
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
                    // v1: $value = $node->unite == null || $node->unite == "" ? '0' : $node->unite;
                    const value = refNode.unit != null && refNode.unit !== ""
                        ? String(refNode.unit)
                        : "0";
                    parts.push(value);
                    csvRow[refNode.name] = parseFloat(value) || 0;
                }
                else {
                    // v1: Sample from distribution based on distribution_shape[0].name
                    if (refNode.distributionShape && refNode.distributionShape.length > 0) {
                        const sampledValue = sampleFromDistribution(refNode.distributionShape[0]);
                        // v1: formula[] = '(' . $randomNumber . ')'
                        parts.push("(" + String(sampledValue) + ")");
                        csvRow[refNode.name] = sampledValue;
                    }
                    else {
                        const value = refNode.unit != null && refNode.unit !== ""
                            ? String(refNode.unit)
                            : "0";
                        parts.push(value);
                        csvRow[refNode.name] = parseFloat(value) || 0;
                    }
                }
            }
            else {
                // v1: type==2 (VARIABLE): $formula2 = $this->recursiveCalculate($node, $j);
                //     $formula[] = '(' . implode('', $formula2) . ')'
                if (refNode.formula && refNode.formula.length > 0) {
                    visited.add(token);
                    const val = evaluateFormulaWithSamples(refNode.formula, nodeMap, activeNodeIds, csvRow, iterationIndex, visited);
                    visited.delete(token);
                    // v1 wraps recursive result in parentheses
                    parts.push("(" + (val !== null ? String(val) : "0") + ")");
                    csvRow[refNode.name] = val ?? 0;
                }
                else {
                    parts.push("0");
                }
            }
        }
        else {
            // String token (operator: +, -, *, /, etc.)
            parts.push(String(token));
        }
    }
    // v1: Join formula parts, apply regex, evaluate
    const expression = parts.join("");
    return evaluateExpression(expression);
}
/**
 * Compute percentiles [0, 10, 20, ..., 100] from a samples array.
 * Port of ApiController::simulationChart().
 *
 * v1: sort($muestras);
 *     $index = floor(($percentil / 100) * (count($muestras) - 1));
 *     $values[] = $muestras[$index];
 */
export function computePercentiles(samples) {
    if (samples.length === 0)
        return {};
    const sorted = [...samples].sort((a, b) => a - b);
    const percentiles = {};
    for (let p = 0; p <= 100; p += 10) {
        // v1: floor((percentil / 100) * (count - 1))
        const index = Math.floor((p / 100) * (sorted.length - 1));
        percentiles[String(p)] = sorted[index];
    }
    return percentiles;
}
//# sourceMappingURL=engine.js.map