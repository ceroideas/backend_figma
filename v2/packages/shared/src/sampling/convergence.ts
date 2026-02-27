/**
 * Convergence tracking for auto-stop Monte Carlo.
 *
 * Uses Welford's online algorithm for numerically stable running
 * mean/variance computation.
 */

import type { AutoStopConfig, ConvergenceState, ConvergenceCheckpoint } from "./types";

export interface ConvergenceTracker {
  /** Add a batch of samples and check convergence. */
  addBatch(samples: number[]): ConvergenceState;
  /** Get current state without adding data. */
  getState(): ConvergenceState;
}

/**
 * Create a convergence tracker for auto-stop simulation.
 *
 * Tracks:
 * - Running mean and variance via Welford's algorithm
 * - Coefficient of variation of the mean (SE / |mean|)
 * - Optionally: VaR(5%) stability across batch checkpoints
 * - Estimated number of iterations to converge
 */
export function createConvergenceTracker(config: AutoStopConfig): ConvergenceTracker {
  // Welford state
  let n = 0;
  let mean = 0;
  let m2 = 0; // sum of squared deviations

  // VaR tracking: maintain sorted samples for P5 computation
  // We use a reservoir approach — keep all samples for exact P5
  let allSamples: number[] = [];
  const varCheckpoints: number[] = []; // P5 values at each batch checkpoint

  // History tracking for convergence visualization
  const history: ConvergenceCheckpoint[] = [];

  function addSample(x: number): void {
    n++;
    const delta = x - mean;
    mean += delta / n;
    const delta2 = x - mean;
    m2 += delta * delta2;
  }

  function getVariance(): number {
    return n > 1 ? m2 / (n - 1) : 0;
  }

  function computeCV(): number {
    if (n === 0 || mean === 0) return Infinity;
    const se = Math.sqrt(getVariance() / n);
    return se / Math.abs(mean);
  }

  function computeVarCV(): number | null {
    if (!config.checkVaR || varCheckpoints.length < 3) return null;

    // CV of the last few VaR estimates
    const recent = varCheckpoints.slice(-5);
    const varMean = recent.reduce((a, b) => a + b, 0) / recent.length;
    if (Math.abs(varMean) < 1e-15) return null;
    const varVariance =
      recent.reduce((s, v) => s + (v - varMean) ** 2, 0) / recent.length;
    return Math.sqrt(varVariance) / Math.abs(varMean);
  }

  function estimateN(): number | null {
    if (n < 10 || mean === 0) return null;
    const stdDev = Math.sqrt(getVariance());
    // N_est = (stdDev / (cvTarget * |mean|))^2
    const required = Math.pow(stdDev / (config.cvTarget * Math.abs(mean)), 2);
    return Math.ceil(required);
  }

  function buildState(): ConvergenceState {
    const meanCV = computeCV();
    const varCV = computeVarCV();
    const meetsMinIterations = n >= config.minIterations;

    const meanConverged = meanCV < config.cvTarget;
    const varConverged = !config.checkVaR || varCV === null || varCV < config.varCvTarget;
    const converged = meetsMinIterations && meanConverged && varConverged;

    return {
      currentN: n,
      meanCV: isFinite(meanCV) ? meanCV : 1,
      varCV,
      converged,
      estimatedN: estimateN(),
      history: history.length > 0 ? history : undefined,
    };
  }

  return {
    addBatch(samples: number[]): ConvergenceState {
      for (const s of samples) {
        addSample(s);
      }

      // Track VaR checkpoint if enabled
      if (config.checkVaR) {
        allSamples.push(...samples);
        // Compute P5 from all accumulated samples
        const sorted = [...allSamples].sort((a, b) => a - b);
        const p5Idx = Math.floor(sorted.length * 0.05);
        varCheckpoints.push(sorted[p5Idx]);

        // Memory management: if we have too many samples, subsample
        if (allSamples.length > 50000) {
          // Keep every other sample (still gives good P5 estimate)
          allSamples = allSamples.filter((_, i) => i % 2 === 0);
        }
      }

      // Record checkpoint for convergence visualization
      const checkpoint: ConvergenceCheckpoint = {
        n,
        mean,
        meanCV: computeCV(),
      };
      if (config.checkVaR && varCheckpoints.length > 0) {
        checkpoint.var5 = varCheckpoints[varCheckpoints.length - 1];
        const vCV = computeVarCV();
        if (vCV !== null) checkpoint.varCV = vCV;
      }
      history.push(checkpoint);

      return buildState();
    },

    getState(): ConvergenceState {
      return buildState();
    },
  };
}
