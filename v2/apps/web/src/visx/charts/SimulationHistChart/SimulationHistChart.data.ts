import type { ExportRow } from '@core/types';
import { findNumericColumn, numericColumns } from '@core/data';

export interface SimBin {
  x0: number;
  x1: number;
  count: number;
}

export type SimulationHistChartDatum = SimBin;

export interface SimStats {
  mean: number;
  stdDev: number;
  p5: number;
  p50: number;
  p95: number;
  probPositive: number;
}

// Pre-computed bin frequencies for 10,000 NPV simulations (in $M)
const binWidth = 4;
const binStart = -30;
const binCount = 25;

export const simulationHistChartData: SimBin[] = Array.from({ length: binCount }, (_, i) => {
  const x0 = binStart + i * binWidth;
  const x1 = x0 + binWidth;
  // Approximate a normal-ish distribution centered around +12M with some skew
  const center = 12;
  const sigma = 18;
  const mid = x0 + binWidth / 2;
  const z = (mid - center) / sigma;
  const density = Math.exp(-0.5 * z * z);
  const count = Math.round(density * 1600 + Math.random() * 40);
  return { x0, x1, count: Math.max(10, count) };
});

export const simStats: SimStats = {
  mean: 12.4,
  stdDev: 17.8,
  p5: -18.2,
  p50: 13.1,
  p95: 42.6,
  probPositive: 0.742,
};

export const maxBinCount = Math.max(...simulationHistChartData.map((b) => b.count));
export const xDomain: [number, number] = [binStart, binStart + binCount * binWidth];

export function toExportRows(): ExportRow[] {
  return simulationHistChartData.map((b) => ({
    'Bin Start ($M)': b.x0,
    'Bin End ($M)': b.x1,
    Frequency: b.count,
  }));
}

export function fromExportRows(rows: ExportRow[]): SimBin[] {
  if (!rows.length) return [];
  const x0Col = findNumericColumn(rows, ['bin start', 'x0', 'start', 'from', 'lower']);
  const x1Col = findNumericColumn(rows, ['bin end', 'x1', 'end', 'to', 'upper']);
  const countCol = findNumericColumn(rows, ['frequency', 'count', 'freq', 'n', 'occurrences']);
  const nums = numericColumns(rows);
  const fallback0 = nums[0] ?? '';
  const fallback1 = nums[1] ?? '';
  const fallback2 = nums[2] ?? nums[1] ?? '';
  return rows.map(row => ({
    x0: Number(row[x0Col ?? fallback0] ?? 0) || 0,
    x1: Number(row[x1Col ?? fallback1] ?? 0) || 0,
    count: Number(row[countCol ?? fallback2] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : simulationHistChartData;
  const domain: [number, number] = data.length
    ? [Math.min(...data.map((b) => b.x0)), Math.max(...data.map((b) => b.x1))]
    : xDomain;
  return {
    simBins: data,
    maxBinCount: Math.max(...data.map((b) => b.count)),
    xDomain: domain,
  };
}
