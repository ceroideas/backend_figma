import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';
import { padDomain } from '@core/utils/domainPad';

export interface ErrorBarDatum {
  category: string;
  mean: number;
  lower: number;
  upper: number;
}

export const errorBarData: ErrorBarDatum[] = [
  { category: 'Homepage Redesign', mean: 12.5, lower: 10.2, upper: 14.8 },
  { category: 'New Checkout', mean: 8.3, lower: 5.1, upper: 11.5 },
  { category: 'Social Proof', mean: 3.2, lower: 1.0, upper: 5.4 },
  { category: 'Dark Mode', mean: -1.5, lower: -4.2, upper: 1.2 },
  { category: 'Push Notifications', mean: 6.7, lower: 4.3, upper: 9.1 },
  { category: 'Onboarding Flow', mean: 15.2, lower: 12.8, upper: 17.6 },
  { category: 'Search UX', mean: 2.1, lower: -0.5, upper: 4.7 },
  { category: 'Pricing Page', mean: 9.8, lower: 7.4, upper: 12.2 },
];

export const getCategory = (d: ErrorBarDatum) => d.category;
export const getMean = (d: ErrorBarDatum) => d.mean;
export const getLower = (d: ErrorBarDatum) => d.lower;
export const getUpper = (d: ErrorBarDatum) => d.upper;

export const xDomain = errorBarData.map(getCategory);

const allValues = errorBarData.flatMap((d) => [d.lower, d.upper]);
export const yDomain: [number, number] = padDomain(Math.min(...allValues), Math.max(...allValues), 0.1);

export function isSignificant(d: ErrorBarDatum): boolean {
  return d.lower > 0 || d.upper < 0;
}

export function toExportRows(): ExportRow[] {
  return errorBarData.map((d) => ({
    Feature: d.category,
    'Mean Lift (%)': d.mean,
    'CI Lower (%)': d.lower,
    'CI Upper (%)': d.upper,
    Significant: isSignificant(d) ? 'Yes' : 'No',
  }));
}

export function fromExportRows(rows: ExportRow[]): ErrorBarDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['category', 'name', 'label', 'group', 'type']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    category: String(row[labelKey] ?? ''),
    mean: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    lower: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    upper: Number(row[numCols[2] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : errorBarData;
  const allValues = data.flatMap((d) => [d.lower, d.upper]);
  return {
    errorBarData: data,
    xDomain: data.map(getCategory),
    yDomain: padDomain(Math.min(...allValues), Math.max(...allValues), 0.1),
  };
}
