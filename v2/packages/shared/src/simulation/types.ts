import type { SamplingConfig, AutoStopConfig, ConvergenceState, SamplingMethod } from "../sampling/types";

export interface StrategyOverrideEntry {
  nodeId: string;
  changeType: "absolute" | "percentage" | "override";
  changeValue: number;
  years?: Record<string, number> | null;
}

export interface SimulationConfig {
  projectId: string;
  steps: number;
  activeNodeIds: string[];
  sceneryName: string;
  year: string;
  sampling?: SamplingConfig;
  autoStop?: AutoStopConfig;
  strategyOverrides?: StrategyOverrideEntry[];
  /** Optional seed for reproducible PRNG. Auto-generated if omitted. */
  seed?: string;
}

export interface SimulationResult {
  samples: number[];
  csvData: CsvDataRow[];
  percentiles: Record<string, number>;
  executionTime: number;
  convergence?: ConvergenceState;
  samplingMethod?: SamplingMethod;
  /** Actual seed used (auto-generated or user-provided). */
  seed?: string;
}

/** Flat record: node names → sampled values, plus _iteration and _result keys */
export type CsvDataRow = Record<string, number>;

export interface SimulationProgress {
  progress: number;
  total: number;
  status: "running" | "completed" | "failed";
  error?: string;
}
