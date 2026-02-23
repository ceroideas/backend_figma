import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface StepLineDatum {
  period: number;
  label: string;
  value: number;
}

export const stepLineData: StepLineDatum[] = [
  { period: 1, label: 'Jan', value: 9.99 },
  { period: 2, label: 'Feb', value: 9.99 },
  { period: 3, label: 'Mar', value: 14.99 },
  { period: 4, label: 'Apr', value: 14.99 },
  { period: 5, label: 'May', value: 14.99 },
  { period: 6, label: 'Jun', value: 19.99 },
  { period: 7, label: 'Jul', value: 19.99 },
  { period: 8, label: 'Aug', value: 24.99 },
  { period: 9, label: 'Sep', value: 24.99 },
  { period: 10, label: 'Oct', value: 24.99 },
  { period: 11, label: 'Nov', value: 29.99 },
  { period: 12, label: 'Dec', value: 29.99 },
];

export const getPeriod = (d: StepLineDatum) => d.period;
export const getValue = (d: StepLineDatum) => d.value;
export const getLabel = (d: StepLineDatum) => d.label;

export const xDomain: [number, number] = [1, 12];
export const yDomain: [number, number] = [0, 35];

export function toExportRows(): ExportRow[] {
  return stepLineData.map((d) => ({
    Period: d.period,
    Month: d.label,
    'Price ($)': d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): StepLineDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    label: strCol ? String(row[strCol] ?? '') : '',
    period: Number(row[numCols[0]] ?? 0),
    value: Number(row[numCols[1]] ?? 0),

  } as StepLineDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : stepLineData;

  const periods = data.map(getPeriod);
  const values = data.map(getValue);

  const resolvedXDomain: [number, number] = extRows
    ? [Math.min(...periods), Math.max(...periods)]
    : xDomain;
  const resolvedYDomain: [number, number] = extRows
    ? [0, Math.max(...values) * 1.1]
    : yDomain;

  return {
    stepLineData: data,
    xDomain: resolvedXDomain,
    yDomain: resolvedYDomain,
  };
}
