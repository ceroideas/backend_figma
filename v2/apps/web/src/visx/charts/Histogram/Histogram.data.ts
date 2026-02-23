import type { ExportRow } from '@core/types';
import { findNumericColumn, numericColumns } from '@core/data';
import { padDomainFromZero } from '@core/utils/domainPad';

export interface HistogramDatum {
  value: number;
}

export interface HistogramBin {
  x0: number;
  x1: number;
  count: number;
}

// ~200 deterministic response-time values (ms), roughly log-normal shaped
const NUM_VALUES = 200;
const NUM_BINS = 20;

export const rawValues: HistogramDatum[] = Array.from({ length: NUM_VALUES }, (_, i) => ({
  value:
    80 +
    120 * Math.abs(Math.sin(i * 0.37) + Math.sin(i * 0.71) * 0.5) +
    Math.abs(Math.sin(i * 1.23)) * 100,
}));

const values = rawValues.map((d) => d.value);
const minValue = Math.min(...values);
const maxValue = Math.max(...values);
const binWidth = (maxValue - minValue) / NUM_BINS;

// Pre-compute bins
export const bins: HistogramBin[] = Array.from({ length: NUM_BINS }, (_, i) => {
  const x0 = minValue + i * binWidth;
  const x1 = x0 + binWidth;
  const count = values.filter((v) => (i === NUM_BINS - 1 ? v >= x0 && v <= x1 : v >= x0 && v < x1)).length;
  return { x0, x1, count };
});

export const maxCount = Math.max(...bins.map((b) => b.count));
export const totalCount = values.length;

// Statistics
export const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
const sorted = [...values].sort((a, b) => a - b);
export const median =
  sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)];

export const valueRange: [number, number] = [minValue, maxValue];

// Accessors
export const getBinX0 = (b: HistogramBin) => b.x0;
export const getBinX1 = (b: HistogramBin) => b.x1;
export const getBinCount = (b: HistogramBin) => b.count;

export function toExportRows(): ExportRow[] {
  return bins.map((b) => ({
    'Bin Start (ms)': Math.round(b.x0),
    'Bin End (ms)': Math.round(b.x1),
    Count: b.count,
    'Percentage': `${((b.count / totalCount) * 100).toFixed(1)}%`,
  }));
}

export function fromExportRows(rows: ExportRow[]): HistogramDatum[] {
  if (!rows.length) return [];
  const numCol = findNumericColumn(rows, ['value', 'amount', 'response', 'time', 'duration', 'latency']);
  if (!numCol) {
    const allNum = numericColumns(rows);
    if (allNum.length === 0) return [];
    return rows.map(row => ({ value: Number(row[allNum[0]] ?? 0) || 0 }));
  }
  return rows.map(row => ({ value: Number(row[numCol] ?? 0) || 0 }));
}

/** Convert raw HistogramDatum[] values into HistogramBin[] so the chart always works with bins. */
function binRawValues(data: HistogramDatum[], numBins = NUM_BINS): HistogramBin[] {
  const vals = data.map((d) => d.value);
  if (vals.length === 0) return [];
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const width = (max - min) / numBins || 1;
  return Array.from({ length: numBins }, (_, i) => {
    const x0 = min + i * width;
    const x1 = x0 + width;
    const count = vals.filter((v) => (i === numBins - 1 ? v >= x0 && v <= x1 : v >= x0 && v < x1)).length;
    return { x0, x1, count };
  });
}

function computeStats(data: HistogramBin[]) {
  // Reconstruct approximate values from bins for mean/median
  const vals: number[] = [];
  for (const b of data) {
    const mid = (b.x0 + b.x1) / 2;
    for (let j = 0; j < b.count; j++) vals.push(mid);
  }
  if (vals.length === 0) return { mean: 0, median: 0, totalCount: 0 };
  const total = vals.length;
  const m = vals.reduce((s, v) => s + v, 0) / total;
  const s = [...vals].sort((a, b) => a - b);
  const med = s.length % 2 === 0 ? (s[s.length / 2 - 1] + s[s.length / 2]) / 2 : s[Math.floor(s.length / 2)];
  return { mean: m, median: med, totalCount: total };
}

export function resolveData(extRows?: ExportRow[]) {
  const data: HistogramBin[] = extRows ? binRawValues(fromExportRows(extRows)) : bins;
  const mc = Math.max(...data.map((b) => b.count), 0);
  const stats = extRows ? computeStats(data) : { mean, median, totalCount };
  const minVal = data.length > 0 ? data[0].x0 : 0;
  const maxVal = data.length > 0 ? data[data.length - 1].x1 : 1;
  return {
    bins: data,
    maxCount: mc,
    yDomain: padDomainFromZero(mc, 0.1),
    valueRange: [minVal, maxVal] as [number, number],
    mean: stats.mean,
    median: stats.median,
    totalCount: stats.totalCount,
  };
}
