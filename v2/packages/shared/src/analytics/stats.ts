import type { RiskMetrics } from "./types";

/**
 * Compute comprehensive risk metrics from a sample array.
 * Single sort, index-based percentiles, single-pass higher moments.
 */
export function computeRiskMetrics(samples: number[]): RiskMetrics {
  if (samples.length === 0) {
    return {
      mean: 0, median: 0, stdDev: 0, skewness: 0, kurtosis: 0,
      min: 0, max: 0,
      p1: 0, p5: 0, p10: 0, p25: 0, p75: 0, p90: 0, p95: 0, p99: 0,
      var5: 0, cvar5: 0, var1: 0, cvar1: 0,
    };
  }

  const sorted = [...samples].sort((a, b) => a - b);
  const n = sorted.length;

  // Mean
  let sum = 0;
  for (let i = 0; i < n; i++) sum += sorted[i];
  const mean = sum / n;

  // Variance, skewness, kurtosis (single pass)
  let m2 = 0, m3 = 0, m4 = 0;
  for (let i = 0; i < n; i++) {
    const d = sorted[i] - mean;
    const d2 = d * d;
    m2 += d2;
    m3 += d2 * d;
    m4 += d2 * d2;
  }
  const variance = m2 / n;
  const stdDev = Math.sqrt(variance);

  const skewness = stdDev > 0 ? (m3 / n) / (stdDev ** 3) : 0;
  const kurtosis = stdDev > 0 ? (m4 / n) / (stdDev ** 4) - 3 : 0; // excess kurtosis

  // Percentile helper (index-based)
  const pct = (p: number) => {
    const idx = Math.floor(n * p);
    return sorted[Math.min(idx, n - 1)];
  };

  const median = n % 2 === 0
    ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
    : sorted[Math.floor(n / 2)];

  const p1 = pct(0.01);
  const p5 = pct(0.05);
  const p10 = pct(0.10);
  const p25 = pct(0.25);
  const p75 = pct(0.75);
  const p90 = pct(0.90);
  const p95 = pct(0.95);
  const p99 = pct(0.99);

  // CVaR: mean of samples at or below the VaR threshold
  const cvarCalc = (threshold: number) => {
    const cutIdx = Math.max(1, Math.floor(n * threshold));
    let s = 0;
    for (let i = 0; i < cutIdx; i++) s += sorted[i];
    return s / cutIdx;
  };

  return {
    mean,
    median,
    stdDev,
    skewness,
    kurtosis,
    min: sorted[0],
    max: sorted[n - 1],
    p1, p5, p10, p25, p75, p90, p95, p99,
    var5: p5,
    cvar5: cvarCalc(0.05),
    var1: p1,
    cvar1: cvarCalc(0.01),
  };
}
