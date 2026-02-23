import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface ExpenseDatum {
  category: string;
  amount: number;
}

export const expenseData: ExpenseDatum[] = [
  { category: 'Salaries', amount: 450000 },
  { category: 'Infrastructure', amount: 180000 },
  { category: 'Marketing', amount: 120000 },
  { category: 'R&D', amount: 95000 },
  { category: 'Operations', amount: 85000 },
  { category: 'Other', amount: 70000 },
];

export const getCategory = (d: ExpenseDatum) => d.category;
export const getAmount = (d: ExpenseDatum) => d.amount;

export const totalAmount = expenseData.reduce((sum, d) => sum + d.amount, 0);
export const getPercentage = (d: ExpenseDatum) => (d.amount / totalAmount) * 100;

export function toExportRows(): ExportRow[] {
  return expenseData.map((d) => ({
    Category: d.category,
    Amount: `$${d.amount.toLocaleString()}`,
    Percentage: `${getPercentage(d).toFixed(1)}%`,
  }));
}

export function fromExportRows(rows: ExportRow[]): ExpenseDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['category', 'name', 'label', 'group', 'type']);
  const valueKey = findNumericColumn(rows, ['amount']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    category: String(row[labelKey] ?? ''),
    amount: Number(row[valueKey] ?? 0) || 0,

  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : expenseData;
  return {
    expenseData: data,
    totalAmount: data.reduce((sum, d) => sum + d.amount, 0),
  };
}
