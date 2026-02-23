import datasets from '../../core/data/datasets.json';
import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface DonutDatum {
  label: string;
  value: number;
}

const raw = datasets.proportional.marketShare;

export const donutData: DonutDatum[] = raw.map((d) => ({
  label: d.label,
  value: d.value,
}));

export const getLabel = (d: DonutDatum) => d.label;
export const getValue = (d: DonutDatum) => d.value;

export const total = donutData.reduce((sum, d) => sum + d.value, 0);

export function toExportRows(): ExportRow[] {
  return raw.map((d) => ({
    Label: d.label,
    Value: d.value,
    Percentage: Math.round((d.value / total) * 1000) / 10,
  }));
}

export function fromExportRows(rows: ExportRow[]): DonutDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['label', 'name', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    label: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,

  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : donutData;
  return {
    donutData: data,
    total: data.reduce((sum, d) => sum + d.value, 0),
  };
}
