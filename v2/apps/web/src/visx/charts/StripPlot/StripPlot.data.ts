import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findStringColumn, numericColumns } from '@core/data';

export interface StripDatum {
  category: string;
  value: number;
  jitter: number;
}

/** Deterministic pseudo-random jitter using index-based sine */
function seededJitter(index: number): number {
  return Math.sin(index * 12.9898) * 0.5;
}

const categories = ['Q1', 'Q2', 'Q3', 'Q4'] as const;

const rawValues: Record<string, number[]> = {
  Q1: [18, 42, 67, 23, 95, 134, 51, 29, 78, 110, 45, 162, 37, 88, 14, 56, 123],
  Q2: [32, 58, 91, 145, 72, 19, 103, 44, 187, 66, 28, 115, 53, 82, 39, 168],
  Q3: [25, 74, 49, 138, 62, 97, 15, 156, 83, 34, 108, 47, 71, 192, 121, 55, 30, 89],
  Q4: [41, 86, 127, 63, 11, 175, 52, 99, 144, 36, 78, 22, 112, 68, 159, 46],
};

let globalIndex = 0;
export const stripData: StripDatum[] = categories.flatMap((cat) =>
  rawValues[cat].map((value) => {
    const datum: StripDatum = {
      category: cat,
      value,
      jitter: seededJitter(globalIndex),
    };
    globalIndex++;
    return datum;
  }),
);

export const getCategory = (d: StripDatum) => d.category;
export const getValue = (d: StripDatum) => d.value;
export const getJitter = (d: StripDatum) => d.jitter;

export const categoryList = [...categories];

export const valueDomain = padDomainFromZero(Math.max(...stripData.map(getValue)), 0.1);

/** Compute median for a given category */
export function medianForCategory(cat: string): number {
  const values = stripData
    .filter((d) => d.category === cat)
    .map(getValue)
    .sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  return values.length % 2 !== 0
    ? values[mid]
    : (values[mid - 1] + values[mid]) / 2;
}

export function toExportRows(): ExportRow[] {
  return stripData.map((d) => ({
    Category: d.category,
    'Deal Size ($k)': d.value,
    Jitter: Math.round(d.jitter * 1000) / 1000,
  }));
}

export function fromExportRows(rows: ExportRow[]): StripDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    category: strCol ? String(row[strCol] ?? '') : '',
    value: Number(row[numCols[0]] ?? 0),
    jitter: Number(row[numCols[1]] ?? 0),

  } as StripDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : stripData;
  return {
    stripData: data,
    valueDomain: padDomainFromZero(Math.max(...data.map(getValue)), 0.1),
  };
}
