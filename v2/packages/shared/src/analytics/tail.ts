import type { TailAnalysis, TailNodeShift } from "./types";
import type { CsvDataRow } from "../simulation/types";

/**
 * Analyze what drives the worst N% of outcomes.
 *
 * Compares the mean of each input node in the tail (worst percentileThreshold%)
 * vs the median band (p40-p60), expressed in standard deviations of each node.
 */
export function analyzeTail(
  csvData: CsvDataRow[],
  samples: number[],
  percentileThreshold: number,
  nodeNames: string[]
): TailAnalysis {
  if (csvData.length < 10 || samples.length < 10 || nodeNames.length === 0) {
    return {
      tailThreshold: percentileThreshold,
      tailCutoff: 0,
      tailCount: 0,
      nodeShifts: [],
    };
  }

  const n = samples.length;
  const sorted = [...samples].sort((a, b) => a - b);
  const tailCutoffIdx = Math.max(1, Math.floor(n * (percentileThreshold / 100)));
  const tailCutoff = sorted[tailCutoffIdx - 1];

  // Indices of tail samples (worst N%)
  const tailIndices: number[] = [];
  // Indices of median band (p40-p60)
  const medianBandIndices: number[] = [];

  const p40 = sorted[Math.floor(n * 0.40)];
  const p60 = sorted[Math.floor(n * 0.60)];

  for (let i = 0; i < n; i++) {
    if (samples[i] <= tailCutoff) {
      tailIndices.push(i);
    }
    if (samples[i] >= p40 && samples[i] <= p60) {
      medianBandIndices.push(i);
    }
  }

  // Cap tail indices to expected count
  if (tailIndices.length > tailCutoffIdx) {
    tailIndices.length = tailCutoffIdx;
  }

  const nodeShifts: TailNodeShift[] = [];

  for (const nodeName of nodeNames) {
    const allValues = csvData.map((row) => Number(row[nodeName]) || 0);

    // Node std dev (full distribution)
    let sum = 0;
    for (let i = 0; i < allValues.length; i++) sum += allValues[i];
    const mean = sum / allValues.length;
    let variance = 0;
    for (let i = 0; i < allValues.length; i++) variance += (allValues[i] - mean) ** 2;
    const stdDev = Math.sqrt(variance / allValues.length);

    // Tail mean
    let tailSum = 0;
    for (const idx of tailIndices) tailSum += allValues[idx];
    const tailMean = tailIndices.length > 0 ? tailSum / tailIndices.length : 0;

    // Median band mean
    let medianSum = 0;
    for (const idx of medianBandIndices) medianSum += allValues[idx];
    const medianMean = medianBandIndices.length > 0 ? medianSum / medianBandIndices.length : mean;

    const shiftStdDevs = stdDev > 0 ? (tailMean - medianMean) / stdDev : 0;

    nodeShifts.push({
      nodeName,
      medianMean,
      tailMean,
      shiftStdDevs: isFinite(shiftStdDevs) ? shiftStdDevs : 0,
      isDriverOfTail: Math.abs(shiftStdDevs) > 1.0,
    });
  }

  // Sort by |shiftStdDevs| descending
  nodeShifts.sort((a, b) => Math.abs(b.shiftStdDevs) - Math.abs(a.shiftStdDevs));

  return {
    tailThreshold: percentileThreshold,
    tailCutoff,
    tailCount: tailIndices.length,
    nodeShifts,
  };
}

/**
 * Return the N worst (lowest _result) iterations with all node values.
 */
export function getWorstIterations(
  csvData: Record<string, number>[],
  samples: number[],
  count: number = 5
): Record<string, number>[] {
  const indexed = csvData.map((row, i) => ({
    ...row,
    _result: samples[i] ?? Number(row._result) ?? 0,
  }));
  indexed.sort((a, b) => a._result - b._result);
  return indexed.slice(0, count);
}
