import type { CorrelationMatrix } from "./types";
import type { CsvDataRow } from "../simulation/types";

/**
 * Rank-transform with average ranks for ties.
 */
export function rankTransform(values: number[]): number[] {
  const n = values.length;
  const indexed = values.map((v, i) => ({ v, i }));
  indexed.sort((a, b) => a.v - b.v);

  const ranks = new Array<number>(n);
  let i = 0;
  while (i < n) {
    let j = i;
    while (j < n - 1 && indexed[j + 1].v === indexed[j].v) j++;
    const avgRank = (i + j) / 2 + 1; // 1-based average rank
    for (let k = i; k <= j; k++) {
      ranks[indexed[k].i] = avgRank;
    }
    i = j + 1;
  }
  return ranks;
}

/**
 * Pearson correlation between two arrays.
 */
export function pearsonCorrelation(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 2) return 0;

  let sumX = 0, sumY = 0;
  for (let i = 0; i < n; i++) {
    sumX += xs[i];
    sumY += ys[i];
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let sXX = 0, sYY = 0, sXY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    sXX += dx * dx;
    sYY += dy * dy;
    sXY += dx * dy;
  }

  const denom = Math.sqrt(sXX * sYY);
  return denom > 0 ? sXY / denom : 0;
}

/**
 * Spearman rank correlation between two arrays.
 */
export function spearmanCorrelation(xs: number[], ys: number[]): number {
  return pearsonCorrelation(rankTransform(xs), rankTransform(ys));
}

/**
 * Compute N x N correlation matrix from csvData.
 */
export function computeCorrelationMatrix(
  csvData: CsvDataRow[],
  nodeNames: string[],
  method: "pearson" | "spearman" = "pearson"
): CorrelationMatrix {
  const n = nodeNames.length;
  const columns: number[][] = nodeNames.map((name) =>
    csvData.map((row) => Number(row[name]) || 0)
  );

  const corrFn = method === "spearman" ? spearmanCorrelation : pearsonCorrelation;

  // Pre-rank-transform for spearman to avoid repeated ranking
  const data = method === "spearman"
    ? columns.map((col) => rankTransform(col))
    : columns;
  const corrFnActual = method === "spearman" ? pearsonCorrelation : corrFn;

  const matrix: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    matrix[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      const r = corrFnActual(data[i], data[j]);
      matrix[i][j] = r;
      matrix[j][i] = r;
    }
  }

  return { matrix, nodeNames };
}
