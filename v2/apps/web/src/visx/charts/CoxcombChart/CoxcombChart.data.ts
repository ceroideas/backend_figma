import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface CoxcombDatum {
  month: string;
  value: number;
}

/**
 * 12 months of data inspired by Florence Nightingale's original
 * polar area diagram — deaths from preventable disease.
 */
export const coxcombData: CoxcombDatum[] = [
  { month: 'Jan', value: 83 },
  { month: 'Feb', value: 72 },
  { month: 'Mar', value: 51 },
  { month: 'Apr', value: 34 },
  { month: 'May', value: 27 },
  { month: 'Jun', value: 22 },
  { month: 'Jul', value: 18 },
  { month: 'Aug', value: 25 },
  { month: 'Sep', value: 38 },
  { month: 'Oct', value: 56 },
  { month: 'Nov', value: 69 },
  { month: 'Dec', value: 91 },
];

export const getMonth = (d: CoxcombDatum) => d.month;
export const getValue = (d: CoxcombDatum) => d.value;

export const maxValue = Math.max(...coxcombData.map(getValue));

export function toExportRows(): ExportRow[] {
  return coxcombData.map((d) => ({
    Month: d.month,
    Value: d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): CoxcombDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['month']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    month: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,

  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : coxcombData;
  return {
    coxcombData: data,
    maxValue: Math.max(...data.map(getValue)),
  };
}
