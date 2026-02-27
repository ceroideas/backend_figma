/**
 * Latin Hypercube Sampling (LHS) matrix generation.
 *
 * Produces a stratified N x K sample matrix where each column has
 * exactly one sample per stratum, transformed through the distribution's
 * inverse CDF.
 */

import type { DistributionShape } from "../formula/types";
import type { SampleMatrix, NodeColumnMap } from "./types";
import { getInverseCdf } from "./inverse-cdf";

export interface LhsNodeConfig {
  nodeId: string;
  distribution: DistributionShape;
}

export interface LhsResult {
  matrix: SampleMatrix;
  nodeColumnMap: NodeColumnMap;
}

/**
 * Generate a Latin Hypercube Sample matrix.
 *
 * For each of K columns (one per active node):
 *   1. Divide [0,1] into N equal strata
 *   2. Sample one uniform value per stratum
 *   3. Randomly permute (Fisher-Yates) to break any ordering
 *   4. Transform through inverse CDF to get domain values
 *
 * @param n - Number of samples (iterations)
 * @param nodeConfigs - Active node distribution configs
 * @returns N x K matrix of domain-space samples + nodeId-to-column mapping
 */
export function generateLhsMatrix(
  n: number,
  nodeConfigs: LhsNodeConfig[],
  rng: () => number = Math.random
): LhsResult {
  const k = nodeConfigs.length;
  const nodeColumnMap: NodeColumnMap = new Map();

  // Initialize matrix
  const matrix: SampleMatrix = Array.from({ length: n }, () => new Array(k));

  for (let col = 0; col < k; col++) {
    const { nodeId, distribution } = nodeConfigs[col];
    nodeColumnMap.set(nodeId, col);

    const inverseCdf = getInverseCdf(distribution);

    // Create permutation [0, 1, ..., N-1] then Fisher-Yates shuffle
    const perm = new Array(n);
    for (let i = 0; i < n; i++) perm[i] = i;
    fisherYatesShuffle(perm, rng);

    // Generate stratified samples and transform
    for (let i = 0; i < n; i++) {
      // u_i = (perm[i] + rand()) / N  — one uniform sample per stratum
      const u = (perm[i] + rng()) / n;
      matrix[i][col] = inverseCdf(u);
    }
  }

  return { matrix, nodeColumnMap };
}

/** Fisher-Yates shuffle (in-place). */
function fisherYatesShuffle(arr: number[], rng: () => number = Math.random): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
}
