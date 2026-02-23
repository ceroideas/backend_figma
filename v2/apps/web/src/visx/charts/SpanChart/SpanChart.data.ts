import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface SpanDatum {
  city: string;
  minTemp: number;
  maxTemp: number;
  avgTemp: number;
}

const raw: SpanDatum[] = [
  { city: 'Moscow', minTemp: -15, maxTemp: 30, avgTemp: 6 },
  { city: 'Dubai', minTemp: 15, maxTemp: 48, avgTemp: 28 },
  { city: 'London', minTemp: 2, maxTemp: 30, avgTemp: 12 },
  { city: 'Tokyo', minTemp: -2, maxTemp: 35, avgTemp: 16 },
  { city: 'Sydney', minTemp: 8, maxTemp: 40, avgTemp: 18 },
  { city: 'New York', minTemp: -10, maxTemp: 35, avgTemp: 13 },
  { city: 'Singapore', minTemp: 23, maxTemp: 34, avgTemp: 27 },
  { city: 'Reykjavik', minTemp: -5, maxTemp: 15, avgTemp: 4 },
  { city: 'Cairo', minTemp: 8, maxTemp: 42, avgTemp: 22 },
  { city: 'S\u00e3o Paulo', minTemp: 10, maxTemp: 35, avgTemp: 20 },
];

export const spanData: SpanDatum[] = raw.sort(
  (a, b) => (b.maxTemp - b.minTemp) - (a.maxTemp - a.minTemp),
);

export const getCity = (d: SpanDatum) => d.city;
export const getMin = (d: SpanDatum) => d.minTemp;
export const getMax = (d: SpanDatum) => d.maxTemp;
export const getAvg = (d: SpanDatum) => d.avgTemp;
export const getRange = (d: SpanDatum) => d.maxTemp - d.minTemp;

export const yDomain = spanData.map(getCity);
export const xDomain = [
  Math.min(...spanData.map(getMin)) - 5,
  Math.max(...spanData.map(getMax)) + 5,
];

export function toExportRows(): ExportRow[] {
  return spanData.map((d) => ({
    City: d.city,
    'Min Temp (\u00b0C)': d.minTemp,
    'Max Temp (\u00b0C)': d.maxTemp,
    'Avg Temp (\u00b0C)': d.avgTemp,
    'Range (\u00b0C)': d.maxTemp - d.minTemp,
  }));
}

export function fromExportRows(rows: ExportRow[]): SpanDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['city']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    city: String(row[labelKey] ?? ''),
    minTemp: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    maxTemp: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    avgTemp: Number(row[numCols[2] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : spanData;
  return {
    spanData: data,
    yDomain: data.map(getCity),
    xDomain: [
  Math.min(...data.map(getMin)) - 5,
  Math.max(...data.map(getMax)) + 5,
],
  };
}
