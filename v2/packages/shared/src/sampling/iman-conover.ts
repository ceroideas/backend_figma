/**
 * Iman-Conover algorithm for inducing rank correlation structure
 * in a sample matrix while preserving exact marginal distributions.
 *
 * Reference: Iman, R.L. & Conover, W.J. (1982). A distribution-free
 * approach to inducing rank correlation among input variables.
 * Communications in Statistics, 11(3), 311-334.
 */

import type { SampleMatrix } from "./types";
import {
  cholesky,
  nearestPositiveDefinite,
  pearsonCorrelation,
  transpose,
  matMul,
} from "./linalg";
import { normalInverseCdf } from "./inverse-cdf";

/**
 * Apply Iman-Conover correlation induction to an LHS matrix.
 *
 * Steps:
 * 1. Generate N x K standard normal score matrix Z
 * 2. Compute empirical correlation R_Z of Z
 * 3. Cholesky: L_target = cholesky(targetCorr), L_Z = cholesky(R_Z)
 * 4. Transform Z so it has target correlation structure
 * 5. Use rank ordering from transformed Z to reorder original LHS values
 *
 * The result has the exact same marginal values (just reordered)
 * but approximate target rank correlations.
 *
 * @param matrix - N x K LHS-generated domain values
 * @param targetCorr - K x K target rank correlation matrix
 * @returns N x K reordered matrix with induced correlations
 */
export function applyImanConover(
  matrix: SampleMatrix,
  targetCorr: number[][],
  rng: () => number = Math.random
): SampleMatrix {
  const n = matrix.length;
  const k = matrix[0].length;

  if (k === 0 || n === 0) return matrix;
  if (k === 1) return matrix; // No correlation to induce with single variable

  // Step 1: Generate N x K standard normal score matrix
  const Z: number[][] = Array.from({ length: n }, () =>
    Array.from({ length: k }, () => {
      // Box-Muller or inverse CDF from uniform
      const u = rng();
      return normalInverseCdf(Math.max(1e-10, Math.min(1 - 1e-10, u)));
    })
  );

  // Step 2: Compute empirical Pearson correlation of Z
  const R_Z = pearsonCorrelation(Z);

  // Step 3: Cholesky decompositions
  const pdTarget = nearestPositiveDefinite(targetCorr);
  let L_target: number[][];
  let L_Z: number[][];
  try {
    L_target = cholesky(pdTarget);
    L_Z = cholesky(R_Z);
  } catch {
    // If Cholesky fails even after nearestPD, return original matrix
    return matrix;
  }

  // Step 4: Compute transformation matrix
  // We want Z_new = Z * T where T = inv(L_Z) * L_target (operating on columns)
  // More precisely: Z_new^T = L_target * inv(L_Z) * Z^T
  // Which means Z_new = Z * inv(L_Z)^T * L_target^T

  // Compute inv(L_Z) via forward substitution on identity columns
  const invL_Z: number[][] = Array.from({ length: k }, () => new Array(k).fill(0));
  for (let col = 0; col < k; col++) {
    const e = new Array(k).fill(0);
    e[col] = 1;
    // Solve L_Z * x = e
    const x = new Array(k).fill(0);
    for (let i = 0; i < k; i++) {
      let sum = 0;
      for (let j = 0; j < i; j++) {
        sum += L_Z[i][j] * x[j];
      }
      x[i] = L_Z[i][i] > 1e-10 ? (e[i] - sum) / L_Z[i][i] : 0;
    }
    for (let i = 0; i < k; i++) invL_Z[i][col] = x[i];
  }

  // T = inv(L_Z)^T * L_target^T
  const invL_ZT = transpose(invL_Z);
  const L_targetT = transpose(L_target);
  const T = matMul(invL_ZT, L_targetT);

  // Z_corrected = Z * T
  const Z_corrected: number[][] = Array.from({ length: n }, (_, i) => {
    const row = new Array(k).fill(0);
    for (let j = 0; j < k; j++) {
      let sum = 0;
      for (let l = 0; l < k; l++) {
        sum += Z[i][l] * T[l][j];
      }
      row[j] = sum;
    }
    return row;
  });

  // Step 5: For each column, get rank ordering from Z_corrected
  // and apply it to the original LHS values
  const result: SampleMatrix = Array.from({ length: n }, () => new Array(k));

  for (let col = 0; col < k; col++) {
    // Get rank ordering from Z_corrected column
    const indices = Array.from({ length: n }, (_, i) => i);
    indices.sort((a, b) => Z_corrected[a][col] - Z_corrected[b][col]);

    // Sort original LHS values for this column
    const sortedValues = Array.from({ length: n }, (_, i) => matrix[i][col]);
    sortedValues.sort((a, b) => a - b);

    // Place sorted values according to rank ordering
    for (let rank = 0; rank < n; rank++) {
      result[indices[rank]][col] = sortedValues[rank];
    }
  }

  return result;
}
