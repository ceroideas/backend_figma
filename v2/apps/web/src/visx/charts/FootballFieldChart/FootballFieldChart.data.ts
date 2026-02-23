import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';
import { padDomain } from '@core/utils/domainPad';

export interface ValuationMethod {
  method: string;
  low: number;
  mid: number;
  high: number;
}

export type FootballFieldDatum = ValuationMethod;

export const valuationData: ValuationMethod[] = [
  { method: 'DCF', low: 28.5, mid: 34.2, high: 40.8 },
  { method: 'Comparable Companies', low: 30.1, mid: 35.5, high: 39.2 },
  { method: 'Precedent Transactions', low: 32.0, mid: 37.8, high: 43.5 },
  { method: 'LBO', low: 26.0, mid: 31.0, high: 36.5 },
  { method: '52-Week Range', low: 24.8, mid: 32.1, high: 38.4 },
  { method: 'Analyst Targets', low: 29.5, mid: 35.0, high: 41.2 },
];

export const currentSharePrice = 33.5; // $B

export const getMethod = (d: ValuationMethod) => d.method;
export const getLow = (d: ValuationMethod) => d.low;
export const getMid = (d: ValuationMethod) => d.mid;
export const getHigh = (d: ValuationMethod) => d.high;

export const yDomain = valuationData.map(getMethod);

const allValues = valuationData.flatMap((d) => [d.low, d.high]);
export const xDomain: [number, number] = padDomain(Math.min(...allValues), Math.max(...allValues), 0.1);

export function toExportRows(): ExportRow[] {
  return valuationData.map((d) => ({
    Method: d.method,
    'Low ($B)': d.low,
    'Mid ($B)': d.mid,
    'High ($B)': d.high,
    'Range ($B)': +(d.high - d.low).toFixed(1),
  }));
}

export function fromExportRows(rows: ExportRow[]): ValuationMethod[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['method']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    method: String(row[labelKey] ?? ''),
    low: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    mid: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    high: Number(row[numCols[2] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : valuationData;
  const allValues = data.flatMap((d) => [d.low, d.high]);
  return {
    valuationData: data,
    yDomain: data.map(getMethod),
    xDomain: padDomain(Math.min(...allValues), Math.max(...allValues), 0.1),
  };
}
