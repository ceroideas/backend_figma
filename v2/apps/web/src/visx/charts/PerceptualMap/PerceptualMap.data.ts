import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface PerceptualMapDatum {
  brand: string;
  x: number;
  y: number;
}

export interface AxisLabels {
  xLow: string;
  xHigh: string;
  yLow: string;
  yHigh: string;
}

export const axisLabels: AxisLabels = {
  xLow: 'Economy',
  xHigh: 'Premium',
  yLow: 'Traditional',
  yHigh: 'Innovative',
};

export const perceptualMapData: PerceptualMapDatum[] = [
  { brand: 'Tesla', x: 3.5, y: 4.2 },
  { brand: 'BMW', x: 3.8, y: 1.5 },
  { brand: 'Toyota', x: -1.2, y: -0.8 },
  { brand: 'Honda', x: -2.0, y: 0.5 },
  { brand: 'Mercedes', x: 4.0, y: 0.2 },
  { brand: 'Hyundai', x: -2.5, y: 1.8 },
  { brand: 'Volvo', x: 2.0, y: 2.5 },
  { brand: 'Ford', x: -1.5, y: -2.0 },
  { brand: 'Audi', x: 3.2, y: 1.0 },
  { brand: 'Kia', x: -3.0, y: 2.2 },
];

export const getBrand = (d: PerceptualMapDatum) => d.brand;
export const getX = (d: PerceptualMapDatum) => d.x;
export const getY = (d: PerceptualMapDatum) => d.y;

export function toExportRows(): ExportRow[] {
  return perceptualMapData.map((d) => ({
    Brand: d.brand,
    X: d.x,
    Y: d.y,
    [`${axisLabels.xLow} - ${axisLabels.xHigh}`]: d.x,
    [`${axisLabels.yLow} - ${axisLabels.yHigh}`]: d.y,
  }));
}

export function fromExportRows(rows: ExportRow[]): PerceptualMapDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    brand: strCol ? String(row[strCol] ?? '') : '',
    x: Number(row[numCols[0]] ?? 0),
    y: Number(row[numCols[1]] ?? 0),

  } as PerceptualMapDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : perceptualMapData;
  return {
    perceptualMapData: data,
    axisLabels,
  };
}
