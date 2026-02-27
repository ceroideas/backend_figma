/** Multi-method sensitivity result per input node */
export interface SensitivityResult {
  nodeName: string;
  /** Spearman rank correlation with output (model-free, robust) */
  spearmanRank: number;
  /** Standardized regression coefficient (linear assumption) */
  regressionBeta: number;
  /** Partial rank correlation coefficient (confounding-aware) */
  prcc: number;
  /** % of output variance explained (regression-based) */
  varianceContrib: number;
}

/** Full output from computeSensitivity including diagnostics */
export interface SensitivityOutput {
  results: SensitivityResult[];
  /** Coefficient of determination — fraction of variance explained by linear model */
  rSquared: number;
  /** Condition number of X'X — high value (>30) signals multicollinearity */
  conditionNumber: number;
}

/** Pairwise correlation matrix */
export interface CorrelationMatrix {
  matrix: number[][];
  nodeNames: string[];
}

/** Per-node shift between median band and tail */
export interface TailNodeShift {
  nodeName: string;
  medianMean: number;
  tailMean: number;
  /** (tailMean - medianMean) / nodeStdDev */
  shiftStdDevs: number;
  /** |shift| > 1.0 */
  isDriverOfTail: boolean;
}

/** Tail analysis result */
export interface TailAnalysis {
  /** Percentile threshold used (e.g. 5 = worst 5%) */
  tailThreshold: number;
  /** Actual output value at the tail boundary */
  tailCutoff: number;
  /** Number of samples in the tail */
  tailCount: number;
  /** Per-node shift analysis, sorted by |shiftStdDevs| desc */
  nodeShifts: TailNodeShift[];
}

/** Comprehensive risk/distribution metrics */
export interface RiskMetrics {
  mean: number;
  median: number;
  stdDev: number;
  skewness: number;
  kurtosis: number;
  min: number;
  max: number;
  p1: number;
  p5: number;
  p10: number;
  p25: number;
  p75: number;
  p90: number;
  p95: number;
  p99: number;
  /** Value-at-Risk at 5% (= p5) */
  var5: number;
  /** Conditional VaR: mean of samples below p5 */
  cvar5: number;
  /** Value-at-Risk at 1% */
  var1: number;
  /** Conditional VaR at 1% */
  cvar1: number;
}
