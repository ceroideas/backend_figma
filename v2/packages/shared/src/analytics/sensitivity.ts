import type { SensitivityResult, SensitivityOutput } from "./types";
import type { CsvDataRow } from "../simulation/types";
import { spearmanCorrelation, rankTransform, pearsonCorrelation } from "./correlation";

/**
 * Multivariate OLS regression returning standardized coefficients.
 * X: n×p matrix (columns = inputs), y: n×1 vector (output)
 * Returns: beta[] (standardized), R²
 *
 * Uses normal equations: β = (XᵀX)⁻¹ Xᵀy
 * Then standardizes: β_std_i = β_i * (std_xi / std_y)
 */
function multipleRegression(
  X: number[][],
  y: number[]
): { betas: number[]; rSquared: number } {
  const n = y.length;
  const p = X.length; // number of input variables

  if (n < p + 1 || p === 0) {
    return { betas: new Array(p).fill(0), rSquared: 0 };
  }

  // Column means and stds
  const meanY = y.reduce((a, b) => a + b, 0) / n;
  const colMeans = X.map((col) => col.reduce((a, b) => a + b, 0) / n);
  const colStds = X.map((col, j) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += (col[i] - colMeans[j]) ** 2;
    return Math.sqrt(s / n);
  });
  let stdY = 0;
  for (let i = 0; i < n; i++) stdY += (y[i] - meanY) ** 2;
  stdY = Math.sqrt(stdY / n);

  if (stdY === 0) return { betas: new Array(p).fill(0), rSquared: 0 };

  // Center the data
  const Xc = X.map((col, j) => col.map((v) => v - colMeans[j]));
  const yc = y.map((v) => v - meanY);

  // XᵀX (p×p symmetric matrix)
  const XtX: number[][] = Array.from({ length: p }, () => new Array(p).fill(0));
  for (let i = 0; i < p; i++) {
    for (let j = i; j < p; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) s += Xc[i][k] * Xc[j][k];
      XtX[i][j] = s;
      XtX[j][i] = s;
    }
  }

  // Xᵀy (p×1)
  const Xty = new Array(p).fill(0);
  for (let i = 0; i < p; i++) {
    let s = 0;
    for (let k = 0; k < n; k++) s += Xc[i][k] * yc[k];
    Xty[i] = s;
  }

  // Solve via Cholesky (XᵀX is symmetric positive semi-definite)
  // Add small ridge for numerical stability
  const ridge = 1e-8;
  for (let i = 0; i < p; i++) XtX[i][i] += ridge;

  const betas = solveSymmetric(XtX, Xty);
  if (!betas) return { betas: new Array(p).fill(0), rSquared: 0 };

  // Compute R²
  let ssRes = 0, ssTot = 0;
  for (let k = 0; k < n; k++) {
    let pred = 0;
    for (let j = 0; j < p; j++) pred += betas[j] * Xc[j][k];
    ssRes += (yc[k] - pred) ** 2;
    ssTot += yc[k] ** 2;
  }
  const rSquared = ssTot > 0 ? 1 - ssRes / ssTot : 0;

  // Standardize betas
  const stdBetas = betas.map((b, j) =>
    colStds[j] > 0 ? b * (colStds[j] / stdY) : 0
  );

  return { betas: stdBetas, rSquared: Math.max(0, Math.min(1, rSquared)) };
}

/**
 * Solve Ax = b for symmetric positive-definite A via Gaussian elimination.
 */
function solveSymmetric(A: number[][], b: number[]): number[] | null {
  const n = A.length;
  // Augmented matrix
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    // Partial pivoting
    let maxRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > maxVal) {
        maxVal = Math.abs(M[row][col]);
        maxRow = row;
      }
    }
    if (maxVal < 1e-12) return null;
    if (maxRow !== col) [M[col], M[maxRow]] = [M[maxRow], M[col]];

    // Eliminate
    for (let row = col + 1; row < n; row++) {
      const factor = M[row][col] / M[col][col];
      for (let j = col; j <= n; j++) M[row][j] -= factor * M[col][j];
    }
  }

  // Back substitution
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) sum -= M[i][j] * x[j];
    x[i] = sum / M[i][i];
  }
  return x;
}

/**
 * Compute partial rank correlation coefficient (PRCC) for each input vs output.
 *
 * PRCC removes confounding by regressing each variable (input_i and output)
 * on all other inputs, then correlating the residuals.
 */
function computePRCC(
  rankedCols: number[][],
  rankedY: number[]
): number[] {
  const p = rankedCols.length;
  const n = rankedY.length;

  if (p <= 1) {
    // With only 1 input, PRCC = Spearman
    return p === 1 ? [pearsonCorrelation(rankedCols[0], rankedY)] : [];
  }

  const prcc = new Array(p).fill(0);

  for (let i = 0; i < p; i++) {
    // Regress rankedCols[i] on all other ranked cols
    const others = rankedCols.filter((_, j) => j !== i);
    const residX = residualsFromRegression(others, rankedCols[i], n);

    // Regress rankedY on all other ranked cols
    const residY = residualsFromRegression(others, rankedY, n);

    prcc[i] = pearsonCorrelation(residX, residY);
  }

  return prcc;
}

/**
 * Get residuals from regressing y on X columns.
 */
function residualsFromRegression(X: number[][], y: number[], n: number): number[] {
  const p = X.length;
  if (p === 0) return [...y];

  const meanY = y.reduce((a, b) => a + b, 0) / n;
  const colMeans = X.map((col) => col.reduce((a, b) => a + b, 0) / n);

  const Xc = X.map((col, j) => col.map((v) => v - colMeans[j]));
  const yc = y.map((v) => v - meanY);

  const XtX: number[][] = Array.from({ length: p }, () => new Array(p).fill(0));
  for (let i = 0; i < p; i++) {
    for (let j = i; j < p; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) s += Xc[i][k] * Xc[j][k];
      XtX[i][j] = s;
      XtX[j][i] = s;
    }
  }
  const ridge = 1e-8;
  for (let i = 0; i < p; i++) XtX[i][i] += ridge;

  const Xty = new Array(p).fill(0);
  for (let i = 0; i < p; i++) {
    let s = 0;
    for (let k = 0; k < n; k++) s += Xc[i][k] * yc[k];
    Xty[i] = s;
  }

  const betas = solveSymmetric(XtX, Xty);
  if (!betas) return [...y];

  const residuals = new Array(n);
  for (let k = 0; k < n; k++) {
    let pred = 0;
    for (let j = 0; j < p; j++) pred += betas[j] * Xc[j][k];
    residuals[k] = yc[k] - pred;
  }
  return residuals;
}

/**
 * Estimate the condition number of the centered X matrix via power iteration
 * on X'X to find the largest and smallest eigenvalues.
 *
 * Condition number = sqrt(λ_max / λ_min).
 * A value > 30 signals multicollinearity.
 */
function computeConditionNumber(Xc: number[][]): number {
  const p = Xc.length;
  const n = Xc[0]?.length ?? 0;
  if (p === 0 || n === 0) return 1;
  if (p === 1) return 1;

  // Build X'X (p×p)
  const XtX: number[][] = Array.from({ length: p }, () => new Array(p).fill(0));
  for (let i = 0; i < p; i++) {
    for (let j = i; j < p; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) s += Xc[i][k] * Xc[j][k];
      XtX[i][j] = s;
      XtX[j][i] = s;
    }
  }

  // Power iteration to find largest eigenvalue
  const maxIters = 100;
  const tol = 1e-8;

  function powerIteration(M: number[][]): number {
    let v = new Array(p).fill(1 / Math.sqrt(p));
    let lambda = 0;
    for (let iter = 0; iter < maxIters; iter++) {
      const Mv = new Array(p).fill(0);
      for (let i = 0; i < p; i++) {
        for (let j = 0; j < p; j++) Mv[i] += M[i][j] * v[j];
      }
      const norm = Math.sqrt(Mv.reduce((s, x) => s + x * x, 0));
      if (norm < 1e-15) return 0;
      const newLambda = norm;
      v = Mv.map((x) => x / norm);
      if (Math.abs(newLambda - lambda) < tol * Math.abs(newLambda)) {
        return newLambda;
      }
      lambda = newLambda;
    }
    return lambda;
  }

  const lambdaMax = powerIteration(XtX);
  if (lambdaMax < 1e-15) return Infinity;

  // Inverse power iteration for smallest eigenvalue: (X'X - lambdaMax*I)
  // We use shifted inverse iteration: find largest eigenvalue of (lambdaMax*I - X'X)
  const shifted: number[][] = XtX.map((row, i) =>
    row.map((val, j) => (i === j ? lambdaMax - val : -val))
  );
  const lambdaShifted = powerIteration(shifted);
  const lambdaMin = Math.max(lambdaMax - lambdaShifted, 1e-15);

  return Math.sqrt(lambdaMax / lambdaMin);
}

/**
 * Multi-method sensitivity analysis.
 *
 * For each input node computes:
 * 1. Spearman rank correlation with output
 * 2. Standardized regression coefficient (SRC)
 * 3. Partial rank correlation coefficient (PRCC)
 * 4. Variance contribution (SRC² as % of R²)
 *
 * Returns SensitivityOutput with results sorted by |spearmanRank| descending,
 * plus R² and condition number diagnostics.
 */
export function computeSensitivity(
  csvData: CsvDataRow[],
  nodeNames: string[]
): SensitivityOutput {
  if (csvData.length < 3 || nodeNames.length === 0) {
    return { results: [], rSquared: 0, conditionNumber: 1 };
  }

  const n = csvData.length;
  // Fix: engine writes _result, not result
  const output = csvData.map((row) => row._result ?? row.result ?? 0);

  // Extract input columns
  const inputCols: number[][] = nodeNames.map((name) =>
    csvData.map((row) => Number(row[name]) || 0)
  );

  // 1. Spearman rank correlations
  const spearmanRanks = nodeNames.map((_, i) =>
    spearmanCorrelation(inputCols[i], output)
  );

  // 2. Standardized regression coefficients (SRC) + R²
  const { betas, rSquared } = multipleRegression(inputCols, output);

  // 3. PRCC
  const rankedCols = inputCols.map((col) => rankTransform(col));
  const rankedY = rankTransform(output);
  const prccs = computePRCC(rankedCols, rankedY);

  // 4. Variance contribution: (SRC_i)² / sum((SRC_j)²) * R²
  const srcSquared = betas.map((b) => b * b);
  const sumSrcSquared = srcSquared.reduce((a, b) => a + b, 0);

  // 5. Condition number of centered X matrix
  const colMeans = inputCols.map((col) => col.reduce((a, b) => a + b, 0) / n);
  const Xc = inputCols.map((col, j) => col.map((v) => v - colMeans[j]));
  const conditionNumber = computeConditionNumber(Xc);

  const results: SensitivityResult[] = nodeNames.map((name, i) => ({
    nodeName: name,
    spearmanRank: isFinite(spearmanRanks[i]) ? spearmanRanks[i] : 0,
    regressionBeta: isFinite(betas[i]) ? betas[i] : 0,
    prcc: isFinite(prccs[i]) ? prccs[i] : 0,
    varianceContrib: sumSrcSquared > 0
      ? (srcSquared[i] / sumSrcSquared) * rSquared * 100
      : 0,
  }));

  // Sort by |spearmanRank| desc
  results.sort((a, b) => Math.abs(b.spearmanRank) - Math.abs(a.spearmanRank));
  return { results, rSquared: Math.max(0, Math.min(1, rSquared)), conditionNumber: isFinite(conditionNumber) ? conditionNumber : Infinity };
}

/**
 * Compute sensitivity analysis on only the worst-performing tail of the distribution.
 *
 * Filters csvData to only iterations in the worst `tailPct`% (lowest _result values),
 * then runs the standard `computeSensitivity` on that subset.
 *
 * This reveals which inputs drive extreme downside outcomes — drivers that may
 * look unimportant on the full distribution but dominate the tail.
 */
export function computeTailSensitivity(
  csvData: CsvDataRow[],
  samples: number[],
  nodeNames: string[],
  tailPct: number = 0.05
): SensitivityOutput {
  if (csvData.length < 3 || nodeNames.length === 0) {
    return { results: [], rSquared: 0, conditionNumber: 1 };
  }

  // Sort samples to find the tail cutoff
  const sortedSamples = [...samples].sort((a, b) => a - b);
  const tailCount = Math.max(3, Math.floor(sortedSamples.length * tailPct));
  const cutoff = sortedSamples[tailCount - 1];

  // Filter csvData rows where _result falls in the worst tail
  const tailRows = csvData.filter((row) => {
    const result = row._result ?? row.result ?? 0;
    return result <= cutoff;
  });

  // Ensure we have enough data points for meaningful analysis
  if (tailRows.length < 3) {
    return { results: [], rSquared: 0, conditionNumber: 1 };
  }

  return computeSensitivity(tailRows, nodeNames);
}
