import type { DistributionShape } from "../formula/types";

export type SamplingMethod = "mc" | "lhs" | "lhs-correlated";

export interface SamplingConfig {
  method: SamplingMethod;
  /** K x K target rank correlations for Iman-Conover */
  correlationMatrix?: number[][];
  /** nodeId order matching matrix rows/cols */
  correlationNodeIds?: string[];
}

export interface AutoStopConfig {
  enabled: boolean;
  /** Coefficient of variation target (default 0.01 = 1%) */
  cvTarget: number;
  /** Also check VaR(5%) convergence */
  checkVaR: boolean;
  /** VaR CV target (default 0.05 = 5%) */
  varCvTarget: number;
  /** Iterations per convergence check (default 500) */
  batchSize: number;
  /** Hard cap (default 100000) */
  maxIterations: number;
  /** Minimum before first check (default 1000) */
  minIterations: number;
}

export interface ConvergenceCheckpoint {
  n: number;
  mean: number;
  meanCV: number;
  var5?: number;
  varCV?: number;
}

export interface ConvergenceState {
  currentN: number;
  /** Current coefficient of variation of the mean */
  meanCV: number;
  /** Current VaR CV (if checkVaR) */
  varCV: number | null;
  converged: boolean;
  /** Estimated iterations to converge */
  estimatedN: number | null;
  /** History of checkpoint measurements for convergence visualization */
  history?: ConvergenceCheckpoint[];
}

/** N rows x K columns */
export type SampleMatrix = number[][];
/** nodeId -> column index */
export type NodeColumnMap = Map<string, number>;
/** Maps u in [0,1] to domain value */
export type InverseCdfFn = (u: number) => number;

export interface NodeDistConfig {
  nodeId: string;
  distribution: DistributionShape;
}

export const AUTO_STOP_DEFAULTS: AutoStopConfig = {
  enabled: false,
  cvTarget: 0.01,
  checkVaR: false,
  varCvTarget: 0.05,
  batchSize: 500,
  maxIterations: 100000,
  minIterations: 1000,
};
