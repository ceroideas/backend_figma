import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface SemiCircleDatum {
  value: number;
  max: number;
  label: string;
  unit: string;
}

export const semiCircleData: SemiCircleDatum = {
  value: 73,
  max: 100,
  label: 'Customer Satisfaction',
  unit: '%',
};

export const getValue = (d: SemiCircleDatum) => d.value;
export const getMax = (d: SemiCircleDatum) => d.max;
export const getLabel = (d: SemiCircleDatum) => d.label;
export const getUnit = (d: SemiCircleDatum) => d.unit;

export function toExportRows(): ExportRow[] {
  return [
    {
      Metric: semiCircleData.label,
      Value: semiCircleData.value,
      Max: semiCircleData.max,
      Percentage: Math.round((semiCircleData.value / semiCircleData.max) * 1000) / 10,
      Unit: semiCircleData.unit,
    },
  ];
}

export function fromExportRows(rows: ExportRow[]): SemiCircleDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['label', 'name', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    label: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,
    max: Number(row[findColumn(rows, ['max'], v => typeof v === 'number') ?? ''] ?? 0) || 0,
    unit: '',
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const items = fromExportRows(extRows);
    const datum: SemiCircleDatum = items.length > 0
      ? items[0]
      : { value: 0, max: 100, label: '', unit: '' };
    return { semiCircleData: datum };
  }
  return { semiCircleData };
}
