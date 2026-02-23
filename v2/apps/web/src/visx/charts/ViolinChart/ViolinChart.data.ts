import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface ViolinDatum {
  category: string;
  values: number[];
}

export const violinData: ViolinDatum[] = [
  {
    category: 'Engineering',
    values: [
      62, 68, 72, 75, 78, 80, 82, 85, 87, 88, 90, 92, 93, 95, 97, 98,
      100, 102, 105, 108, 110, 112, 115, 118, 120, 125, 130, 135, 140,
      145, 150, 155, 160, 168, 175,
    ],
  },
  {
    category: 'Design',
    values: [
      45, 50, 52, 55, 58, 60, 62, 64, 65, 67, 68, 70, 72, 74, 75, 76,
      78, 80, 82, 84, 85, 87, 88, 90, 92, 95, 98, 100, 105, 110, 115,
      120, 125,
    ],
  },
  {
    category: 'Marketing',
    values: [
      40, 45, 48, 50, 52, 55, 57, 58, 60, 62, 63, 65, 67, 68, 70, 72,
      73, 75, 76, 78, 80, 82, 85, 88, 90, 92, 95, 98, 100, 105, 110,
      115,
    ],
  },
  {
    category: 'Sales',
    values: [
      42, 45, 48, 50, 52, 55, 58, 60, 62, 65, 68, 70, 72, 75, 78, 80,
      82, 85, 88, 90, 95, 100, 105, 110, 115, 120, 125, 130, 140, 150,
      160, 170, 180,
    ],
  },
  {
    category: 'Support',
    values: [
      40, 42, 44, 46, 48, 50, 52, 53, 55, 56, 58, 60, 62, 63, 65, 66,
      68, 70, 72, 74, 75, 76, 78, 80, 82, 84, 86, 88, 90, 92, 95,
    ],
  },
];

export const getCategory = (d: ViolinDatum) => d.category;
export const getValues = (d: ViolinDatum) => d.values;

/**
 * Gaussian kernel density estimation.
 * Returns an array of { x, density } points for the given values.
 */
export function computeKDE(
  values: number[],
  bandwidth: number,
  steps: number,
): { x: number; density: number }[] {
  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const range = max - min;
  const stepSize = range / (steps - 1);
  const n = values.length;

  const result: { x: number; density: number }[] = [];

  for (let i = 0; i < steps; i++) {
    const x = min + i * stepSize;
    let densitySum = 0;

    for (let j = 0; j < n; j++) {
      const u = (x - values[j]) / bandwidth;
      // Gaussian kernel: (1 / sqrt(2*PI)) * exp(-0.5 * u^2)
      densitySum += Math.exp(-0.5 * u * u) / Math.sqrt(2 * Math.PI);
    }

    const density = densitySum / (n * bandwidth);
    result.push({ x, density });
  }

  return result;
}

/**
 * Compute quantile from sorted array.
 */
function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function getStats(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    min: sorted[0],
    q1: quantile(sorted, 0.25),
    median: quantile(sorted, 0.5),
    q3: quantile(sorted, 0.75),
    max: sorted[sorted.length - 1],
  };
}

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  violinData.forEach((d) => {
    d.values.forEach((v) => {
      rows.push({
        Category: d.category,
        'Salary (K)': v,
      });
    });
  });
  return rows;
}

export function fromExportRows(rows: ExportRow[]): ViolinDatum[] {
  if (!rows.length) return [];
  const catCol = findStringColumn(rows, ['category', 'group', 'department', 'label', 'name']);
  const valCol = findNumericColumn(rows, ['value', 'salary', 'amount', 'score']);
  if (!catCol || !valCol) return [];
  const groups = new Map<string, number[]>();
  for (const row of rows) {
    const cat = String(row[catCol] ?? '');
    const val = Number(row[valCol] ?? 0) || 0;
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat)!.push(val);
  }
  return Array.from(groups.entries()).map(([category, values]) => ({ category, values }));
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const data = fromExportRows(extRows);
    return { violinData: data };
  }
  return { violinData };
}
