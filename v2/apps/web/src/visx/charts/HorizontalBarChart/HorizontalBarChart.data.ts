import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';
import { padDomainFromZero } from '@core/utils/domainPad';

export interface HorizontalBarDatum {
  label: string;
  value: number;
}

export const horizontalBarData: HorizontalBarDatum[] = [
  { label: 'JavaScript', value: 95 },
  { label: 'Python', value: 92 },
  { label: 'TypeScript', value: 88 },
  { label: 'Java', value: 85 },
  { label: 'C++', value: 78 },
  { label: 'Go', value: 75 },
  { label: 'Rust', value: 72 },
  { label: 'Swift', value: 68 },
  { label: 'Kotlin', value: 65 },
  { label: 'Ruby', value: 60 },
];

export const getLabel = (d: HorizontalBarDatum) => d.label;
export const getValue = (d: HorizontalBarDatum) => d.value;

export const yDomain = horizontalBarData.map(getLabel);
export const xDomain = [0, 100];

/** Column headers detected from external data for tooltip display */
let resolvedLabelHeader = 'Category';
let resolvedValueHeader = 'Value';
export const getLabelHeader = () => resolvedLabelHeader;
export const getValueHeader = () => resolvedValueHeader;

export function toExportRows(): ExportRow[] {
  return horizontalBarData.map((d) => ({
    Language: d.label,
    Popularity: d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): HorizontalBarDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['language', 'name', 'category', 'item', 'label', 'cuenta', 'account']);
  const valueKey = findNumericColumn(rows, ['popularity', 'value', 'amount', 'total', 'count', 'sales', 'revenue', 'ventas', 'volumen']);
  if (!labelKey || !valueKey) return [];
  resolvedLabelHeader = labelKey;
  resolvedValueHeader = valueKey;
  return rows.map(row => ({
    label: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  if (!extRows) {
    resolvedLabelHeader = 'Language';
    resolvedValueHeader = 'Popularity';
  }
  const data = extRows ? fromExportRows(extRows) : horizontalBarData;
  return {
    horizontalBarData: data,
    yDomain: data.map(getLabel),
    xDomain: padDomainFromZero(Math.max(...data.map(getValue)), 0.1) as [number, number],
  };
}
