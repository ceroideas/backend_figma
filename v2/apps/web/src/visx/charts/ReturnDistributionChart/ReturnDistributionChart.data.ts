import type { ExportRow } from '@core/types';

export interface HistBin {
  x0: number;
  x1: number;
  count: number;
}

export interface ReturnStats {
  mean: number;
  stdDev: number;
  skewness: number;
  kurtosis: number;
  var95: number;
  cvar95: number;
}

/* ── Pre-computed histogram bins from ~120 monthly returns ──────────── */

export const bins: HistBin[] = [
  { x0: -12, x1: -10, count: 2 },
  { x0: -10, x1: -8,  count: 3 },
  { x0: -8,  x1: -6,  count: 5 },
  { x0: -6,  x1: -4,  count: 8 },
  { x0: -4,  x1: -2,  count: 14 },
  { x0: -2,  x1: 0,   count: 18 },
  { x0: 0,   x1: 2,   count: 25 },
  { x0: 2,   x1: 4,   count: 20 },
  { x0: 4,   x1: 6,   count: 12 },
  { x0: 6,   x1: 8,   count: 7 },
  { x0: 8,   x1: 10,  count: 4 },
  { x0: 10,  x1: 12,  count: 2 },
];

export const totalCount = bins.reduce((s, b) => s + b.count, 0);
export const maxCount = Math.max(...bins.map((b) => b.count));

export const stats: ReturnStats = {
  mean: 0.85,
  stdDev: 4.32,
  skewness: -0.42,
  kurtosis: 3.85,
  var95: -6.25,
  cvar95: -8.10,
};

/* ── Normal distribution overlay points ────────────────────────────── */

export interface NormalPoint {
  x: number;
  y: number;
}

function normalPDF(x: number, mean: number, std: number): number {
  const z = (x - mean) / std;
  return (1 / (std * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
}

// Scale factor: total count * bin width to match histogram scale
const binWidth = bins[0].x1 - bins[0].x0;
const scaleFactor = totalCount * binWidth;

export const normalCurve: NormalPoint[] = [];
for (let x = -14; x <= 14; x += 0.5) {
  normalCurve.push({
    x,
    y: normalPDF(x, stats.mean, stats.stdDev) * scaleFactor,
  });
}

/* ── Domain helpers ────────────────────────────────────────────────── */

export const xDomain: [number, number] = [-14, 14];
export const yDomain: [number, number] = [0, Math.ceil(maxCount * 1.15)];

/* ── Accessors ─────────────────────────────────────────────────────── */

export const getBinX0 = (d: HistBin) => d.x0;
export const getBinX1 = (d: HistBin) => d.x1;
export const getBinCount = (d: HistBin) => d.count;

/* ── Export ─────────────────────────────────────────────────────────── */

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = bins.map((b) => ({
    'Range Start (%)': b.x0,
    'Range End (%)': b.x1,
    Count: b.count,
    'Pct of Total': Number(((b.count / totalCount) * 100).toFixed(1)),
  }));

  // Add stats as a separate section at the end
  rows.push({
    'Range Start (%)': 'Stats' as unknown as number,
    'Range End (%)': '' as unknown as number,
    Count: '' as unknown as number,
    'Pct of Total': '' as unknown as number,
  });
  rows.push({
    'Range Start (%)': 'Mean (%)' as unknown as number,
    'Range End (%)': stats.mean as number,
    Count: '' as unknown as number,
    'Pct of Total': '' as unknown as number,
  });

  return rows;
}

export function fromExportRows(rows: ExportRow[]): HistBin[] {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  return rows.map(row => ({
    x0: Number(row[keys[0] ?? ''] ?? 0) || 0,
    x1: Number(row[keys[1] ?? ''] ?? 0) || 0,
    count: Number(row[keys[2] ?? ''] ?? 0) || 0,
  } as HistBin));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : bins;
  const binWidth = data[0].x1 - data[0].x0;
  const scaleFactor = totalCount * binWidth;
  return {
    bins: data,
    totalCount: data.reduce((s, b) => s + b.count, 0),
    maxCount: Math.max(...data.map((b) => b.count)),
    yDomain: [0, Math.ceil(maxCount * 1.15)],
  };
}
