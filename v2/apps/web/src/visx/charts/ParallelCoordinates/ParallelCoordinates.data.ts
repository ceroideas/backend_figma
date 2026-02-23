import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface ParallelDatum {
  name: string;
  category: 'A' | 'B' | 'C';
  performance: number;
  reliability: number;
  cost: number;
  speed: number;
  scalability: number;
}

export const parallelData: ParallelDatum[] = [
  { name: 'Product Alpha', category: 'A', performance: 85, reliability: 92, cost: 45, speed: 78, scalability: 88 },
  { name: 'Product Beta', category: 'A', performance: 78, reliability: 88, cost: 52, speed: 85, scalability: 82 },
  { name: 'Product Gamma', category: 'B', performance: 92, reliability: 75, cost: 68, speed: 90, scalability: 95 },
  { name: 'Product Delta', category: 'B', performance: 65, reliability: 82, cost: 35, speed: 68, scalability: 72 },
  { name: 'Product Epsilon', category: 'B', performance: 88, reliability: 90, cost: 58, speed: 82, scalability: 85 },
  { name: 'Product Zeta', category: 'C', performance: 72, reliability: 68, cost: 42, speed: 75, scalability: 70 },
  { name: 'Product Eta', category: 'C', performance: 95, reliability: 88, cost: 78, speed: 92, scalability: 90 },
  { name: 'Product Theta', category: 'A', performance: 80, reliability: 85, cost: 48, speed: 80, scalability: 78 },
  { name: 'Product Iota', category: 'B', performance: 70, reliability: 78, cost: 38, speed: 72, scalability: 75 },
  { name: 'Product Kappa', category: 'C', performance: 82, reliability: 80, cost: 55, speed: 85, scalability: 80 },
];

export type DimensionKey = 'performance' | 'reliability' | 'cost' | 'speed' | 'scalability';

export const dimensions: DimensionKey[] = ['performance', 'reliability', 'cost', 'speed', 'scalability'];

export const dimensionLabels: Record<DimensionKey, string> = {
  performance: 'Performance',
  reliability: 'Reliability',
  cost: 'Cost',
  speed: 'Speed',
  scalability: 'Scalability',
};

export const getName = (d: ParallelDatum) => d.name;
export const getCategory = (d: ParallelDatum) => d.category;
export const getDimensionValue = (d: ParallelDatum, dimension: DimensionKey) => d[dimension];

export const valueDomain = [0, 100] as [number, number];

export function toExportRows(): ExportRow[] {
  return parallelData.map((d) => ({
    Name: d.name,
    Category: d.category,
    Performance: d.performance,
    Reliability: d.reliability,
    Cost: d.cost,
    Speed: d.speed,
    Scalability: d.scalability,
  }));
}

export function fromExportRows(rows: ExportRow[]): ParallelDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['name', 'label', 'category', 'item', 'title']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  const catKey = findStringColumn(rows, ['category', 'group', 'type']);
  return rows.map(row => ({
    name: String(row[labelKey] ?? ''),
    category: (catKey ? String(row[catKey] ?? 'A') : 'A') as 'A' | 'B' | 'C',
    performance: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    reliability: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    cost: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    speed: Number(row[numCols[3] ?? ''] ?? 0) || 0,
    scalability: Number(row[numCols[4] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : parallelData;
  const allValues = data.flatMap(d => dimensions.map(dim => d[dim]));
  return {
    parallelData: data,
    dimensions,
    dimensionLabels,
    valueDomain: [
      Math.min(...allValues, 0),
      Math.max(...allValues, 100),
    ] as [number, number],
  };
}
