import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface ClevelandDatum {
  item: string;
  value: number;
}

export const clevelandData: ClevelandDatum[] = [
  { item: 'Switzerland', value: 86.7 },
  { item: 'Norway', value: 82.3 },
  { item: 'Australia', value: 79.8 },
  { item: 'Germany', value: 76.2 },
  { item: 'Canada', value: 74.5 },
  { item: 'Japan', value: 72.1 },
  { item: 'United Kingdom', value: 69.9 },
  { item: 'France', value: 67.3 },
  { item: 'South Korea', value: 64.8 },
  { item: 'Italy', value: 61.4 },
].sort((a, b) => b.value - a.value);

export const getItem = (d: ClevelandDatum) => d.item;
export const getVal = (d: ClevelandDatum) => d.value;

export const yDomain = clevelandData.map(getItem);
export const xDomain = [0, Math.ceil(Math.max(...clevelandData.map(getVal)) * 1.1)];

export function toExportRows(): ExportRow[] {
  return clevelandData.map((d) => ({
    Country: d.item,
    'Quality of Life Index': d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): ClevelandDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['item']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    item: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,

  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : clevelandData;
  return {
    clevelandData: data,
    yDomain: data.map(getItem),
    xDomain: [0, Math.ceil(Math.max(...data.map(getVal)) * 1.1)],
  };
}
