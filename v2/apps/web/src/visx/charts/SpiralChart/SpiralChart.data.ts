import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface SpiralDatum {
  date: string;
  value: number;
  month: number;
  year: number;
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

// 36 months of web traffic data (2022-2024)
// Seasonal pattern: summer dip (Jun-Aug), December peak, steady growth year-over-year
const rawValues: number[] = [
  // 2022
  82000, 78000, 85000, 91000, 95000, 72000,
  68000, 70000, 88000, 96000, 102000, 130000,
  // 2023
  98000, 94000, 105000, 112000, 118000, 88000,
  84000, 86000, 110000, 121000, 135000, 168000,
  // 2024
  120000, 115000, 130000, 140000, 148000, 108000,
  102000, 106000, 138000, 155000, 170000, 198000,
];

export const spiralData: SpiralDatum[] = rawValues.map((value, i) => {
  const year = 2022 + Math.floor(i / 12);
  const month = i % 12;
  const mm = String(month + 1).padStart(2, '0');
  return {
    date: `${year}-${mm}`,
    value,
    month,
    year,
  };
});

export const getDate = (d: SpiralDatum) => d.date;
export const getValue = (d: SpiralDatum) => d.value;
export const getMonth = (d: SpiralDatum) => d.month;
export const getYear = (d: SpiralDatum) => d.year;

export const monthNames = MONTH_NAMES;
export const years = [2022, 2023, 2024];
export const totalPoints = spiralData.length;

export const valueDomain: [number, number] = [
  Math.min(...spiralData.map(getValue)),
  Math.max(...spiralData.map(getValue)),
];

/** Pre-compute angle for each datum: each year = one full revolution (2pi) */
export function angleForIndex(index: number): number {
  return (index / 12) * 2 * Math.PI - Math.PI / 2;
}

/** Pre-compute radius: spiral outward as index increases */
export function radiusForIndex(index: number, baseRadius: number, radiusGrowth: number): number {
  return baseRadius + (index / totalPoints) * radiusGrowth;
}

export function toExportRows(): ExportRow[] {
  return spiralData.map((d) => ({
    Date: d.date,
    Month: MONTH_NAMES[d.month],
    Year: d.year,
    'Web Traffic': d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): SpiralDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['date', 'time', 'period', 'day', 'month', 'year', 'timestamp']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    date: String(row[labelKey] ?? ''),
    value: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    month: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    year: Number(row[numCols[2] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : spiralData;
  return {
    spiralData: data,
    totalPoints: data.length,
    valueDomain: [
  Math.min(...data.map(getValue)),
  Math.max(...data.map(getValue)),
],
  };
}
