import type { NodeWithSceneries, ProjectData } from "../formula/types";
import type { SimulationConfig, SimulationResult } from "./types";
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
export declare function runSimulation(config: SimulationConfig, nodes: NodeWithSceneries[], project: ProjectData, onProgress?: (current: number, total: number) => void): SimulationResult;
/**
 * Compute percentiles [0, 10, 20, ..., 100] from a samples array.
 *
 *     $index = floor(($percentil / 100) * (count($muestras) - 1));
 *     $values[] = $muestras[$index];
 */
export declare function computePercentiles(samples: number[]): Record<string, number>;
//# sourceMappingURL=engine.d.ts.map