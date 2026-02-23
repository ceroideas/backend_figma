import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface DotPlotDatum {
  category: string;
  value2023: number;
  value2024: number;
}

export const dotPlotData: DotPlotDatum[] = [
  { category: 'United States', value2023: 85, value2024: 90 },
  { category: 'Germany', value2023: 78, value2024: 84 },
  { category: 'Japan', value2023: 82, value2024: 80 },
  { category: 'Brazil', value2023: 42, value2024: 51 },
  { category: 'India', value2023: 38, value2024: 49 },
  { category: 'UK', value2023: 76, value2024: 81 },
  { category: 'France', value2023: 71, value2024: 74 },
  { category: 'Canada', value2023: 73, value2024: 79 },
  { category: 'Australia', value2023: 69, value2024: 75 },
  { category: 'South Korea', value2023: 80, value2024: 88 },
].sort((a, b) => b.value2024 - a.value2024);

export const getCategory = (d: DotPlotDatum) => d.category;
export const getValue2023 = (d: DotPlotDatum) => d.value2023;
export const getValue2024 = (d: DotPlotDatum) => d.value2024;
export const getChange = (d: DotPlotDatum) => d.value2024 - d.value2023;

export const yDomain = dotPlotData.map(getCategory);
export const xDomain = [
  Math.min(...dotPlotData.map(getValue2023), ...dotPlotData.map(getValue2024)) * 0.85,
  Math.max(...dotPlotData.map(getValue2023), ...dotPlotData.map(getValue2024)) * 1.08,
];

export function toExportRows(): ExportRow[] {
  return dotPlotData.map((d) => ({
    Category: d.category,
    '2023': d.value2023,
    '2024': d.value2024,
    Change: d.value2024 - d.value2023,
  }));
}

export function fromExportRows(rows: ExportRow[]): DotPlotDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    category: strCol ? String(row[strCol] ?? '') : '',
    value2023: Number(row[numCols[0]] ?? 0),
    value2024: Number(row[numCols[1]] ?? 0),

  } as DotPlotDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : dotPlotData;
  return {
    dotPlotData: data,
    yDomain: data.map(getCategory),
    xDomain: [
  Math.min(...data.map(getValue2023), ...data.map(getValue2024)) * 0.85,
  Math.max(...data.map(getValue2023), ...data.map(getValue2024)) * 1.08,
],
  };
}
