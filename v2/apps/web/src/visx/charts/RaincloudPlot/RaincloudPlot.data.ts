import type { ExportRow } from '@core/types';

export interface RaincloudGroup {
  name: string;
  values: number[];
}

export interface RaincloudStats {
  name: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  values: number[];
}

const groupA = [12, 15, 18, 14, 22, 25, 19, 16, 20, 23, 17, 21, 24, 13, 27, 26, 18, 20, 15, 22];
const groupB = [30, 35, 28, 40, 33, 38, 42, 31, 36, 29, 37, 34, 41, 32, 39, 44, 30, 35, 33, 38];
const groupC = [50, 55, 48, 52, 58, 60, 53, 47, 56, 51, 54, 59, 49, 57, 62, 46, 53, 55, 50, 61];

export const raincloudGroups: RaincloudGroup[] = [
  { name: 'Treatment A', values: groupA },
  { name: 'Treatment B', values: groupB },
  { name: 'Treatment C', values: groupC },
];

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function computeStats(group: RaincloudGroup): RaincloudStats {
  const sorted = [...group.values].sort((a, b) => a - b);
  return {
    name: group.name,
    min: sorted[0],
    q1: quantile(sorted, 0.25),
    median: quantile(sorted, 0.5),
    q3: quantile(sorted, 0.75),
    max: sorted[sorted.length - 1],
    values: sorted,
  };
}

export const raincloudStats: RaincloudStats[] = raincloudGroups.map(computeStats);

/** Simple Gaussian KDE for density shape */
function gaussianKernel(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

export function computeDensity(values: number[], bandwidth: number, steps: number): { x: number; y: number }[] {
  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0] - bandwidth * 2;
  const max = sorted[sorted.length - 1] + bandwidth * 2;
  const step = (max - min) / steps;
  const points: { x: number; y: number }[] = [];

  for (let i = 0; i <= steps; i++) {
    const x = min + i * step;
    let density = 0;
    for (const v of values) {
      density += gaussianKernel((x - v) / bandwidth);
    }
    density /= values.length * bandwidth;
    points.push({ x, y: density });
  }

  return points;
}

export const valueDomain: [number, number] = [
  Math.min(...raincloudGroups.flatMap((g) => g.values)) - 5,
  Math.max(...raincloudGroups.flatMap((g) => g.values)) + 5,
];

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const group of raincloudGroups) {
    for (const value of group.values) {
      rows.push({ Group: group.name, Value: value });
    }
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): RaincloudGroup[] {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  // Expect rows with { Group, Value } — group by the first string column
  const groupKey = keys[0] ?? '';
  const valueKey = keys.find(k => typeof rows[0][k] === 'number') ?? keys[1] ?? '';
  const grouped: Map<string, number[]> = new Map();
  for (const row of rows) {
    const name = String(row[groupKey] ?? '');
    const val = Number(row[valueKey] ?? 0) || 0;
    if (!grouped.has(name)) grouped.set(name, []);
    grouped.get(name)!.push(val);
  }
  return [...grouped.entries()].map(([name, values]) => ({ name, values }));
}

export function resolveData(extRows?: ExportRow[]) {
  const groups = extRows ? fromExportRows(extRows) : raincloudGroups;
  const stats = groups.map(computeStats);
  const domain: [number, number] = [
    Math.min(...groups.flatMap((g) => g.values)) - 5,
    Math.max(...groups.flatMap((g) => g.values)) + 5,
  ];
  return {
    raincloudStats: stats,
    valueDomain: domain,
  };
}
