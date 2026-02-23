import type { ExportRow } from '@core/types';
import { numericColumns } from '@core/data';

export interface ScatterMatrixDatum {
  mpg: number;
  horsepower: number;
  weight: number;
  acceleration: number;
}

/** @deprecated Use ScatterMatrixDatum */
export type ScatterMatrixRow = ScatterMatrixDatum;

/**
 * 30 car records with realistic values.
 * Values are deterministic (no Math.random).
 */
export const scatterMatrixData: ScatterMatrixDatum[] = [
  { mpg: 18, horsepower: 130, weight: 3504, acceleration: 12.0 },
  { mpg: 15, horsepower: 165, weight: 3693, acceleration: 11.5 },
  { mpg: 14, horsepower: 150, weight: 3436, acceleration: 11.0 },
  { mpg: 17, horsepower: 140, weight: 3449, acceleration: 10.5 },
  { mpg: 15, horsepower: 198, weight: 4341, acceleration: 10.0 },
  { mpg: 10, horsepower: 220, weight: 4354, acceleration: 9.0 },
  { mpg: 22, horsepower: 100, weight: 2587, acceleration: 16.0 },
  { mpg: 21, horsepower: 95, weight: 2228, acceleration: 15.5 },
  { mpg: 26, horsepower: 97, weight: 2300, acceleration: 17.0 },
  { mpg: 25, horsepower: 88, weight: 2130, acceleration: 14.5 },
  { mpg: 24, horsepower: 110, weight: 2672, acceleration: 13.5 },
  { mpg: 28, horsepower: 75, weight: 2220, acceleration: 14.0 },
  { mpg: 32, horsepower: 52, weight: 1985, acceleration: 19.4 },
  { mpg: 30, horsepower: 68, weight: 2155, acceleration: 16.5 },
  { mpg: 27, horsepower: 90, weight: 2430, acceleration: 15.0 },
  { mpg: 36, horsepower: 78, weight: 1937, acceleration: 18.6 },
  { mpg: 20, horsepower: 115, weight: 3060, acceleration: 13.0 },
  { mpg: 16, horsepower: 155, weight: 3645, acceleration: 11.2 },
  { mpg: 19, horsepower: 133, weight: 3210, acceleration: 12.8 },
  { mpg: 13, horsepower: 175, weight: 4100, acceleration: 10.2 },
  { mpg: 11, horsepower: 210, weight: 4638, acceleration: 8.5 },
  { mpg: 12, horsepower: 190, weight: 4502, acceleration: 8.8 },
  { mpg: 38, horsepower: 60, weight: 1755, acceleration: 20.5 },
  { mpg: 44, horsepower: 52, weight: 1613, acceleration: 24.6 },
  { mpg: 40, horsepower: 65, weight: 1835, acceleration: 21.0 },
  { mpg: 34, horsepower: 72, weight: 2050, acceleration: 17.5 },
  { mpg: 29, horsepower: 85, weight: 2372, acceleration: 15.8 },
  { mpg: 23, horsepower: 105, weight: 2830, acceleration: 14.2 },
  { mpg: 35, horsepower: 70, weight: 2020, acceleration: 18.0 },
  { mpg: 42, horsepower: 55, weight: 1680, acceleration: 22.0 },
];

export type DimensionKey = keyof ScatterMatrixDatum;

export const dimensions: DimensionKey[] = ['mpg', 'horsepower', 'weight', 'acceleration'];

export const dimensionLabels: Record<DimensionKey, string> = {
  mpg: 'MPG',
  horsepower: 'Horsepower',
  weight: 'Weight (lb)',
  acceleration: 'Accel (s)',
};

/** Accessor for a given dimension key. */
export const getValue = (d: ScatterMatrixDatum, key: DimensionKey): number => d[key];

/** Compute [min, max] domain for a dimension with 5% padding. */
export function getDomain(key: DimensionKey): [number, number] {
  const values = scatterMatrixData.map((d) => d[key]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.05;
  return [min - pad, max + pad];
}

export function toExportRows(): ExportRow[] {
  return scatterMatrixData.map((d) => ({
    MPG: d.mpg,
    Horsepower: d.horsepower,
    'Weight (lb)': d.weight,
    'Acceleration (s)': d.acceleration,
  }));
}

export function fromExportRows(rows: ExportRow[]): ScatterMatrixDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const mpgCol = numCols.find(k => /mpg|miles/i.test(k)) ?? numCols[0] ?? '';
  const hpCol = numCols.find(k => /horse|hp|power/i.test(k)) ?? numCols[1] ?? '';
  const weightCol = numCols.find(k => /weight|mass/i.test(k)) ?? numCols[2] ?? '';
  const accelCol = numCols.find(k => /accel|speed/i.test(k)) ?? numCols[3] ?? '';
  return rows.map(row => ({
    mpg: Number(row[mpgCol] ?? 0) || 0,
    horsepower: Number(row[hpCol] ?? 0) || 0,
    weight: Number(row[weightCol] ?? 0) || 0,
    acceleration: Number(row[accelCol] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : scatterMatrixData;

  function getDomainFromData(key: DimensionKey): [number, number] {
    const values = data.map((d) => d[key]);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pad = (max - min) * 0.05;
    return [min - pad, max + pad];
  }

  return {
    scatterMatrixData: data,
    dimensions,
    dimensionLabels,
    getDomain: extRows ? getDomainFromData : getDomain,
  };
}
