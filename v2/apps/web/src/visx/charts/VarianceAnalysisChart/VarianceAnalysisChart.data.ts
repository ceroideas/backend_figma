import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface VarianceDatum {
  category: string;
  budget: number;
  actual: number;
  variance: number;
  variancePct: number;
  favorable: boolean;
}

const rawData: Array<{ category: string; budget: number; actual: number }> = [
  { category: 'Revenue', budget: 4200, actual: 4550 },
  { category: 'COGS', budget: 1680, actual: 1590 },
  { category: 'Gross Profit', budget: 2520, actual: 2960 },
  { category: 'OpEx', budget: 1200, actual: 1350 },
  { category: 'EBITDA', budget: 1320, actual: 1610 },
  { category: 'Net Income', budget: 920, actual: 1050 },
];

// For cost items (COGS, OpEx), spending less is favorable
const costItems = new Set(['COGS', 'OpEx']);

export const varianceData: VarianceDatum[] = rawData.map((d) => {
  const variance = d.actual - d.budget;
  const variancePct = (variance / d.budget) * 100;
  const isCost = costItems.has(d.category);
  const favorable = isCost ? variance <= 0 : variance >= 0;
  return {
    category: d.category,
    budget: d.budget,
    actual: d.actual,
    variance,
    variancePct,
    favorable,
  };
});

export const categories = varianceData.map((d) => d.category);
export const maxValue = Math.max(...varianceData.flatMap((d) => [d.budget, d.actual]));

export function toExportRows(): ExportRow[] {
  return varianceData.map((d) => ({
    Category: d.category,
    'Budget ($K)': d.budget,
    'Actual ($K)': d.actual,
    'Variance ($K)': d.variance,
    'Variance (%)': Math.round(d.variancePct * 10) / 10,
    Status: d.favorable ? 'Favorable' : 'Unfavorable',
  }));
}

export function fromExportRows(rows: ExportRow[]): VarianceDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['category', 'name', 'label', 'group', 'type']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  const statusKey = findStringColumn(rows, ['status', 'favorable']);
  return rows.map(row => {
    const budget = Number(row[numCols[0] ?? ''] ?? 0) || 0;
    const actual = Number(row[numCols[1] ?? ''] ?? 0) || 0;
    const variance = Number(row[numCols[2] ?? ''] ?? 0) || 0;
    return {
      category: String(row[labelKey] ?? ''),
      budget,
      actual,
      variance,
      variancePct: budget !== 0 ? (variance / budget) * 100 : 0,
      favorable: statusKey
        ? String(row[statusKey] ?? '').toLowerCase() === 'favorable'
        : variance >= 0,
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : varianceData;
  return {
    varianceData: data,
    categories: data.map((d) => d.category),
    maxValue: Math.max(...data.flatMap((d) => [d.budget, d.actual])),
  };
}
