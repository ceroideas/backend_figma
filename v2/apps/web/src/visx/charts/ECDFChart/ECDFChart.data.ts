import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface ECDFDatum {
  value: number;
  cdf: number;
}

/** Raw sample data: 30 response times in milliseconds */
const rawValues: number[] = [
  12, 15, 18, 22, 25, 27, 30, 32, 35, 38,
  40, 42, 44, 47, 50, 52, 55, 58, 60, 63,
  67, 70, 75, 80, 85, 90, 98, 105, 115, 130,
];

/** Compute ECDF: sort values and assign cumulative probabilities */
function computeECDF(values: number[]): ECDFDatum[] {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  return sorted.map((value, i) => ({
    value,
    cdf: (i + 1) / n,
  }));
}

export const ecdfData: ECDFDatum[] = computeECDF(rawValues);

export const getValue = (d: ECDFDatum) => d.value;
export const getCdf = (d: ECDFDatum) => d.cdf;

export const xDomain: [number, number] = [
  Math.min(...rawValues) - 5,
  Math.max(...rawValues) + 5,
];

export const yDomain: [number, number] = [0, 1];

export function toExportRows(): ExportRow[] {
  return ecdfData.map((d) => ({
    Value: d.value,
    'Cumulative Probability': Math.round(d.cdf * 1000) / 1000,
  }));
}

export function fromExportRows(rows: ExportRow[]): ECDFDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({

    value: Number(row[numCols[0]] ?? 0),
    cdf: Number(row[numCols[1]] ?? 0),

  } as ECDFDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : ecdfData;
  const values = data.map(getValue);
  return {
    ecdfData: data,
    xDomain: extRows
      ? [Math.min(...values) - 5, Math.max(...values) + 5] as [number, number]
      : xDomain,
    yDomain,
  };
}
