import datasets from '../../core/data/datasets.json';
import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findStringColumn, numericColumns } from '@core/data';

export interface BarDatum {
  name: string;
  value: number;
  budget: number;
}

const raw = datasets.categorical.departments;

export const barData: BarDatum[] = raw.map((d) => ({
  name: d.name,
  value: d.value,
  budget: d.budget,
}));

export const getName = (d: BarDatum) => d.name;
export const getValue = (d: BarDatum) => d.value;
export const getBudget = (d: BarDatum) => d.budget;

export const xDomain = barData.map(getName);
export const yDomain = padDomainFromZero(Math.max(...barData.map(getValue)), 0.1);

export function toExportRows(): ExportRow[] {
  return raw.map((d) => ({
    Department: d.name,
    Value: d.value,
    Budget: d.budget,
  }));
}

export function fromExportRows(rows: ExportRow[]): BarDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    name: strCol ? String(row[strCol] ?? '') : '',
    value: Number(row[numCols[0]] ?? 0),
    budget: Number(row[numCols[1]] ?? 0),

  } as BarDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : barData;
  return {
    barData: data,
    xDomain: data.map(getName),
    yDomain: padDomainFromZero(Math.max(...data.map(getValue)), 0.1),
  };
}
