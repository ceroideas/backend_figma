import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface ControlDatum {
  observation: number;
  value: number;
}

const mean = 50.0;
const ucl = 58.5;
const lcl = 41.5;

export const controlLimits = { mean, ucl, lcl };

export const controlData: ControlDatum[] = [
  { observation: 1, value: 49.2 },
  { observation: 2, value: 51.8 },
  { observation: 3, value: 47.3 },
  { observation: 4, value: 52.1 },
  { observation: 5, value: 48.7 },
  { observation: 6, value: 53.4 },
  { observation: 7, value: 50.9 },
  { observation: 8, value: 46.2 },
  { observation: 9, value: 55.1 },
  { observation: 10, value: 59.8 },
  { observation: 11, value: 51.3 },
  { observation: 12, value: 48.9 },
  { observation: 13, value: 50.7 },
  { observation: 14, value: 44.2 },
  { observation: 15, value: 52.6 },
  { observation: 16, value: 40.1 },
  { observation: 17, value: 49.8 },
  { observation: 18, value: 53.2 },
  { observation: 19, value: 47.6 },
  { observation: 20, value: 51.4 },
  { observation: 21, value: 56.3 },
  { observation: 22, value: 48.1 },
  { observation: 23, value: 50.5 },
  { observation: 24, value: 54.7 },
  { observation: 25, value: 49.3 },
];

export const getObservation = (d: ControlDatum) => d.observation;
export const getValue = (d: ControlDatum) => d.value;

export const xDomain: [number, number] = [1, 25];
export const yDomain: [number, number] = [35, 65];

export function isOutOfControl(d: ControlDatum): boolean {
  return d.value > ucl || d.value < lcl;
}

export function toExportRows(): ExportRow[] {
  return controlData.map((d) => ({
    Observation: d.observation,
    Value: d.value,
    UCL: ucl,
    Mean: mean,
    LCL: lcl,
    'Out of Control': isOutOfControl(d) ? 'Yes' : 'No',
  }));
}

export function fromExportRows(rows: ExportRow[]): ControlDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({

    observation: Number(row[numCols[0]] ?? 0),
    value: Number(row[numCols[1]] ?? 0),

  } as ControlDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : controlData;
  const values = data.map(getValue);
  const observations = data.map(getObservation);
  const dataMean = values.reduce((a, b) => a + b, 0) / (values.length || 1);
  const stdDev = Math.sqrt(values.reduce((a, v) => a + (v - dataMean) ** 2, 0) / (values.length || 1));
  return {
    controlData: data,
    controlLimits: extRows
      ? { mean: dataMean, ucl: dataMean + 3 * stdDev, lcl: dataMean - 3 * stdDev }
      : controlLimits,
    xDomain: extRows
      ? [Math.min(...observations), Math.max(...observations)] as [number, number]
      : xDomain,
    yDomain: extRows
      ? [Math.min(...values) - 5, Math.max(...values) + 5] as [number, number]
      : yDomain,
  };
}
