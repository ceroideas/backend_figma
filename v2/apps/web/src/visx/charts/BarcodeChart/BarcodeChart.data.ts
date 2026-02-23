import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface BarcodeDatum {
  value: number;
  index: number;
}

/**
 * 50 numeric values representing event timestamps (hours in a 24h period).
 * Clustered around morning and evening peaks to show density variation.
 */
const rawValues: number[] = [
  0.5, 1.2, 2.8, 5.1, 6.0, 6.3, 6.5, 6.8, 7.0, 7.1,
  7.3, 7.5, 7.6, 7.8, 8.0, 8.1, 8.3, 8.7, 9.2, 9.8,
  10.5, 11.0, 11.9, 12.1, 12.5, 13.0, 13.8, 14.2, 15.0, 15.5,
  16.0, 16.8, 17.0, 17.2, 17.4, 17.5, 17.7, 17.8, 18.0, 18.1,
  18.3, 18.5, 18.8, 19.2, 19.8, 20.5, 21.0, 22.0, 22.8, 23.5,
];

export const barcodeData: BarcodeDatum[] = rawValues.map((value, index) => ({
  value,
  index,
}));

export const getValue = (d: BarcodeDatum) => d.value;

export const minValue = Math.min(...rawValues);
export const maxValue = Math.max(...rawValues);

/**
 * Compute local density for each point using a simple kernel.
 * Higher density -> higher opacity.
 */
function computeDensity(values: number[], bandwidth: number): number[] {
  return values.map((v) => {
    let count = 0;
    for (const other of values) {
      const dist = Math.abs(v - other);
      if (dist < bandwidth) {
        count += 1 - dist / bandwidth;
      }
    }
    return count;
  });
}

const densities = computeDensity(rawValues, 2.0);
const maxDensity = Math.max(...densities);

/** Normalised density [0, 1] for each data point. */
export const normalisedDensity: number[] = densities.map((d) => d / maxDensity);

export function toExportRows(): ExportRow[] {
  return barcodeData.map((d, i) => ({
    Index: d.index,
    Value: d.value,
    Density: Math.round(normalisedDensity[i] * 100) / 100,
  }));
}

export function fromExportRows(rows: ExportRow[]): BarcodeDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({

    value: Number(row[numCols[0]] ?? 0),
    index: Number(row[numCols[1]] ?? 0),

  } as BarcodeDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : barcodeData;
  const values = data.map(getValue);
  const derivedMin = Math.min(...values);
  const derivedMax = Math.max(...values);
  const derivedDensity = computeDensity(values, 2.0);
  const derivedMaxDensity = Math.max(...derivedDensity);
  const derivedNormalisedDensity = derivedDensity.map((d) => d / derivedMaxDensity);
  return {
    barcodeData: data,
    minValue: derivedMin,
    maxValue: derivedMax,
    normalisedDensity: derivedNormalisedDensity,
  };
}
