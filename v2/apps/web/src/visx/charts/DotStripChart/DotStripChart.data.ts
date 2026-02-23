import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface DotStripDatum {
  category: string;
  value: number;
}

export interface CategoryStats {
  category: string;
  mean: number;
  median: number;
}

// Seeded pseudo-random for reproducibility
function seededValues(seed: number, count: number, min: number, max: number): number[] {
  const values: number[] = [];
  let s = seed;
  for (let i = 0; i < count; i++) {
    s = (s * 16807 + 11) % 2147483647;
    values.push(min + (s / 2147483647) * (max - min));
  }
  return values.map((v) => Math.round(v * 10) / 10);
}

const categories = ['Treatment A', 'Treatment B', 'Control'];
const ranges: [number, number, number, number][] = [
  [101, 15, 52, 88],    // seed, count, min, max
  [202, 15, 40, 76],
  [303, 15, 35, 70],
];

export const dotStripData: DotStripDatum[] = categories.flatMap((category, ci) => {
  const [seed, count, min, max] = ranges[ci];
  return seededValues(seed, count, min, max).map((value) => ({
    category,
    value,
  }));
});

export const getCategory = (d: DotStripDatum) => d.category;
export const getValue = (d: DotStripDatum) => d.value;

function computeStats(cat: string): CategoryStats {
  const vals = dotStripData
    .filter((d) => d.category === cat)
    .map((d) => d.value)
    .sort((a, b) => a - b);
  const mean = vals.reduce((s, v) => s + v, 0) / vals.length;
  const mid = Math.floor(vals.length / 2);
  const median = vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
  return { category: cat, mean: Math.round(mean * 10) / 10, median: Math.round(median * 10) / 10 };
}

export const categoryStats: CategoryStats[] = categories.map(computeStats);

export const categoryDomain = categories;
export const valueDomain = [
  Math.floor(Math.min(...dotStripData.map(getValue)) - 5),
  Math.ceil(Math.max(...dotStripData.map(getValue)) + 5),
];

export function toExportRows(): ExportRow[] {
  return dotStripData.map((d) => ({
    Category: d.category,
    Value: d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): DotStripDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['category', 'name', 'label', 'group', 'type']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    category: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,

  }));
}

function computeStatsFromData(data: DotStripDatum[]): { stats: CategoryStats[]; domain: string[] } {
  const cats = Array.from(new Set(data.map(getCategory)));
  const stats = cats.map((cat) => {
    const vals = data.filter((d) => d.category === cat).map((d) => d.value).sort((a, b) => a - b);
    if (!vals.length) return { category: cat, mean: 0, median: 0 };
    const mean = vals.reduce((s, v) => s + v, 0) / vals.length;
    const mid = Math.floor(vals.length / 2);
    const median = vals.length % 2 ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
    return { category: cat, mean: Math.round(mean * 10) / 10, median: Math.round(median * 10) / 10 };
  });
  return { stats, domain: cats };
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : dotStripData;
  const { stats, domain } = extRows ? computeStatsFromData(data) : { stats: categoryStats, domain: categoryDomain };
  return {
    dotStripData: data,
    categoryStats: stats,
    categoryDomain: domain,
    valueDomain: [
      Math.floor(Math.min(...data.map(getValue)) - 5),
      Math.ceil(Math.max(...data.map(getValue)) + 5),
    ],
  };
}
