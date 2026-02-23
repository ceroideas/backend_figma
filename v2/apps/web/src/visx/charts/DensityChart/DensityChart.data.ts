import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface DensityPoint {
  x: number;
  y: number;
}

export type DensityChartDatum = DensityPoint;

/** 40 sample values representing test scores */
const rawValues: number[] = [
  42, 48, 52, 55, 57, 58, 60, 61, 62, 63,
  64, 65, 65, 66, 67, 67, 68, 68, 69, 70,
  70, 71, 72, 72, 73, 74, 75, 76, 78, 79,
  80, 82, 84, 85, 87, 88, 90, 92, 95, 98,
];

/** Gaussian kernel function */
function gaussianKernel(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

/** Compute kernel density estimation with Gaussian kernel */
function computeKDE(values: number[], bandwidth: number, steps: number): DensityPoint[] {
  const min = Math.min(...values) - bandwidth * 3;
  const max = Math.max(...values) + bandwidth * 3;
  const stepSize = (max - min) / steps;
  const points: DensityPoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const x = min + i * stepSize;
    let density = 0;
    for (const v of values) {
      density += gaussianKernel((x - v) / bandwidth);
    }
    density /= values.length * bandwidth;
    points.push({ x, y: density });
  }

  return points;
}

export const bandwidth = 4;
export const densityData: DensityPoint[] = computeKDE(rawValues, bandwidth, 80);
export const rawData = rawValues;

export const getX = (d: DensityPoint) => d.x;
export const getY = (d: DensityPoint) => d.y;

export const xDomain: [number, number] = [
  Math.min(...densityData.map(getX)),
  Math.max(...densityData.map(getX)),
];

export const yDomain: [number, number] = [
  0,
  Math.max(...densityData.map(getY)) * 1.1,
];

export function toExportRows(): ExportRow[] {
  return densityData.map((d) => ({
    Value: Math.round(d.x * 100) / 100,
    Density: Math.round(d.y * 10000) / 10000,
  }));
}

export function fromExportRows(rows: ExportRow[]): DensityPoint[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    
    x: Number(row[numCols[0]] ?? 0),
    y: Number(row[numCols[1]] ?? 0),

  } as DensityPoint));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : densityData;
  return {
    densityData: data,
    rawData: extRows ? data.map(getX) : rawValues,
    xDomain: [
      Math.min(...data.map(getX)),
      Math.max(...data.map(getX)),
    ] as [number, number],
    yDomain: [
      0,
      Math.max(...data.map(getY)) * 1.1,
    ] as [number, number],
  };
}
