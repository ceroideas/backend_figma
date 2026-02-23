import type { ExportRow } from '@core/types';
import { findNumericColumn, numericColumns } from '@core/data';

export interface ConnectedDatum {
  year: number;
  x: number; // GDP growth %
  y: number; // Unemployment %
}

// Realistic economic cycle: boom/bust trajectory 2010-2024
export const connectedData: ConnectedDatum[] = [
  { year: 2010, x: 2.6, y: 9.6 },  // Recovery from 2008 crisis
  { year: 2011, x: 1.6, y: 8.9 },  // Slow growth, still high unemployment
  { year: 2012, x: 2.2, y: 8.1 },  // Modest improvement
  { year: 2013, x: 1.8, y: 7.4 },  // Gradual decline in unemployment
  { year: 2014, x: 2.5, y: 6.2 },  // Expansion picks up
  { year: 2015, x: 3.1, y: 5.3 },  // Strong growth, falling unemployment
  { year: 2016, x: 1.7, y: 4.9 },  // Growth dip
  { year: 2017, x: 2.4, y: 4.4 },  // Steady expansion
  { year: 2018, x: 3.0, y: 3.9 },  // Peak expansion
  { year: 2019, x: 2.3, y: 3.7 },  // Late cycle
  { year: 2020, x: 0.5, y: 8.1 },  // Pandemic shock
  { year: 2021, x: 5.5, y: 5.4 },  // Rapid rebound
  { year: 2022, x: 2.1, y: 3.6 },  // Normalisation
  { year: 2023, x: 2.5, y: 3.4 },  // Soft landing
  { year: 2024, x: 2.8, y: 4.0 },  // Mild loosening
];

export const getYear = (d: ConnectedDatum) => d.year;
export const getX = (d: ConnectedDatum) => d.x;
export const getY = (d: ConnectedDatum) => d.y;

const allX = connectedData.map(getX);
const allY = connectedData.map(getY);

export const xDomain: [number, number] = [
  Math.min(...allX) - 0.5,
  Math.max(...allX) + 0.5,
];

export const yDomain: [number, number] = [
  Math.min(...allY) - 0.5,
  Math.max(...allY) + 0.5,
];

// Determine which years to label: first, last, and extremes
const minXIndex = allX.indexOf(Math.min(...allX));
const maxXIndex = allX.indexOf(Math.max(...allX));
const minYIndex = allY.indexOf(Math.min(...allY));
const maxYIndex = allY.indexOf(Math.max(...allY));

export const labelledIndices = [
  ...new Set([0, connectedData.length - 1, minXIndex, maxXIndex, minYIndex, maxYIndex]),
];

export function toExportRows(): ExportRow[] {
  return connectedData.map((d) => ({
    Year: d.year,
    'GDP Growth %': d.x,
    'Unemployment %': d.y,
  }));
}

export function fromExportRows(rows: ExportRow[]): ConnectedDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  if (numCols.length < 3) {
    // Need at least 3 numeric columns: year, x, y
    if (numCols.length < 2) return [];
    // With exactly 2, treat first as x and second as y, infer year from index
    return rows.map((row, i) => ({
      year: i,
      x: Number(row[numCols[0]] ?? 0),
      y: Number(row[numCols[1]] ?? 0),
    }));
  }
  // With 3+ numeric columns, find year/time column by hint, then x and y from remaining
  const yearCol = findNumericColumn(rows, ['year', 'date', 'time', 'period', 'quarter']);
  const yearIdx = yearCol ? numCols.indexOf(yearCol) : 0;
  const remaining = numCols.filter((_, i) => i !== yearIdx);
  return rows.map((row) => ({
    year: Number(row[yearCol ?? numCols[0]] ?? 0),
    x: Number(row[remaining[0]] ?? 0),
    y: Number(row[remaining[1]] ?? 0),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : connectedData;
  const allX = data.map(getX);
  const allY = data.map(getY);
  const minXIndex = allX.indexOf(Math.min(...allX));
  const maxXIndex = allX.indexOf(Math.max(...allX));
  const minYIndex = allY.indexOf(Math.min(...allY));
  const maxYIndex = allY.indexOf(Math.max(...allY));
  return {
    connectedData: data,
    xDomain: [
  Math.min(...allX) - 0.5,
  Math.max(...allX) + 0.5,
],
    yDomain: [
  Math.min(...allY) - 0.5,
  Math.max(...allY) + 0.5,
],
    labelledIndices: [
  ...new Set([0, data.length - 1, minXIndex, maxXIndex, minYIndex, maxYIndex]),
],
  };
}
