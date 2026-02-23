import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface PolarAreaDatum {
  month: string;
  sales: number;
}

export const polarAreaData: PolarAreaDatum[] = [
  { month: 'Jan', sales: 45000 },
  { month: 'Feb', sales: 38000 },
  { month: 'Mar', sales: 52000 },
  { month: 'Apr', sales: 48000 },
  { month: 'May', sales: 61000 },
  { month: 'Jun', sales: 55000 },
  { month: 'Jul', sales: 68000 },
  { month: 'Aug', sales: 72000 },
  { month: 'Sep', sales: 58000 },
  { month: 'Oct', sales: 64000 },
  { month: 'Nov', sales: 70000 },
  { month: 'Dec', sales: 78000 },
];

export const getMonth = (d: PolarAreaDatum) => d.month;
export const getSales = (d: PolarAreaDatum) => d.sales;

export const maxSales = Math.max(...polarAreaData.map(getSales));
export const minSales = Math.min(...polarAreaData.map(getSales));

export function toExportRows(): ExportRow[] {
  return polarAreaData.map((d) => ({
    Month: d.month,
    Sales: d.sales,
  }));
}

export function fromExportRows(rows: ExportRow[]): PolarAreaDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['month']);
  const valueKey = findNumericColumn(rows, ['sales']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    month: String(row[labelKey] ?? ''),
    sales: Number(row[valueKey] ?? 0) || 0,

  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : polarAreaData;
  return {
    polarAreaData: data,
    maxSales: Math.max(...data.map(getSales)),
    minSales: Math.min(...data.map(getSales)),
  };
}
