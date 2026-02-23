import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface ProgressDatum {
  metric: string;
  current: number;
  target: number;
}

export const progressData: ProgressDatum[] = [
  { metric: 'Revenue', current: 87, target: 100 },
  { metric: 'Users', current: 72, target: 100 },
  { metric: 'Engagement', current: 94, target: 100 },
  { metric: 'Retention', current: 65, target: 100 },
];

export const getMetric = (d: ProgressDatum) => d.metric;
export const getCurrent = (d: ProgressDatum) => d.current;
export const getTarget = (d: ProgressDatum) => d.target;
export const getPercentage = (d: ProgressDatum) => (d.current / d.target) * 100;

export const overallScore = Math.round(
  progressData.reduce((sum, d) => sum + getPercentage(d), 0) / progressData.length
);

export function toExportRows(): ExportRow[] {
  return progressData.map((d) => ({
    Metric: d.metric,
    Current: d.current,
    Target: d.target,
    Percentage: Math.round(getPercentage(d) * 10) / 10,
  }));
}

export function fromExportRows(rows: ExportRow[]): ProgressDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    metric: strCol ? String(row[strCol] ?? '') : '',
    current: Number(row[numCols[0]] ?? 0),
    target: Number(row[numCols[1]] ?? 0),

  } as ProgressDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : progressData;
  return {
    progressData: data,
    overallScore: Math.round(
  data.reduce((sum, d) => sum + getPercentage(d), 0) / data.length
),
  };
}
