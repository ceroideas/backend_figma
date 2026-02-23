import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface BoxPlotDatum {
  role: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  outliers: number[];
}

export const boxPlotData: BoxPlotDatum[] = [
  {
    role: 'Engineer',
    min: 65,
    q1: 85,
    median: 105,
    q3: 125,
    max: 145,
    outliers: [55, 160, 165],
  },
  {
    role: 'Designer',
    min: 55,
    q1: 70,
    median: 85,
    q3: 100,
    max: 115,
    outliers: [45, 125],
  },
  {
    role: 'PM',
    min: 75,
    q1: 95,
    median: 115,
    q3: 135,
    max: 155,
    outliers: [180],
  },
  {
    role: 'Data Scientist',
    min: 70,
    q1: 90,
    median: 110,
    q3: 130,
    max: 150,
    outliers: [60, 170],
  },
  {
    role: 'DevOps',
    min: 80,
    q1: 100,
    median: 120,
    q3: 140,
    max: 160,
    outliers: [65, 175],
  },
  {
    role: 'QA',
    min: 50,
    q1: 65,
    median: 80,
    q3: 95,
    max: 110,
    outliers: [40, 120],
  },
];

export const getRole = (d: BoxPlotDatum) => d.role;
export const getMin = (d: BoxPlotDatum) => d.min;
export const getQ1 = (d: BoxPlotDatum) => d.q1;
export const getMedian = (d: BoxPlotDatum) => d.median;
export const getQ3 = (d: BoxPlotDatum) => d.q3;
export const getMax = (d: BoxPlotDatum) => d.max;
export const getOutliers = (d: BoxPlotDatum) => d.outliers;

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];

  boxPlotData.forEach(d => {
    rows.push({
      Role: d.role,
      Min: d.min,
      Q1: d.q1,
      Median: d.median,
      Q3: d.q3,
      Max: d.max,
      Outliers: d.outliers.join(', '),
    });
  });

  return rows;
}

export function fromExportRows(rows: ExportRow[]): BoxPlotDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['role']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    role: String(row[labelKey] ?? ''),
    min: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    q1: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    median: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    q3: Number(row[numCols[3] ?? ''] ?? 0) || 0,
    max: Number(row[numCols[4] ?? ''] ?? 0) || 0,
    outliers: [],
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : boxPlotData;
  return {
    boxPlotData: data,
  };
}
