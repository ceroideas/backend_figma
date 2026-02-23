import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface FunnelStageDatum {
  stage: string;
  count: number;
  medianTimeHours?: number;
}

export const getStage = (d: FunnelStageDatum) => d.stage;
export const getCount = (d: FunnelStageDatum) => d.count;
export const getMedianTime = (d: FunnelStageDatum) => d.medianTimeHours;

const funnelData: FunnelStageDatum[] = [
  { stage: 'Website Visit',  count: 50000, medianTimeHours: 0 },
  { stage: 'Signup',         count: 18000, medianTimeHours: 0.5 },
  { stage: 'Activation',     count: 8500,  medianTimeHours: 24 },
  { stage: 'First Purchase', count: 4200,  medianTimeHours: 72 },
  { stage: 'Repeat Purchase',count: 1800,  medianTimeHours: 168 },
];

export const maxCount = funnelData[0].count;

export function toExportRows(): ExportRow[] {
  return funnelData.map(d => ({
    Stage: d.stage,
    Count: d.count,
    'Median Time (hrs)': d.medianTimeHours ?? '',
  }));
}

export function fromExportRows(rows: ExportRow[]): FunnelStageDatum[] {
  if (!rows.length) return [];
  const stageKey = findStringColumn(rows, ['stage', 'Stage', 'step', 'phase']);
  const countKey = findNumericColumn(rows, ['count', 'Count', 'users', 'value']);
  const timeKey = findNumericColumn(rows, ['medianTimeHours', 'Median Time (hrs)', 'median_time', 'time_hours']);
  if (!countKey) return [];
  return rows.map((row, i) => ({
    stage: stageKey ? String(row[stageKey] ?? '') : `Step ${i + 1}`,
    count: Number(row[countKey] ?? 0) || 0,
    medianTimeHours: timeKey ? (Number(row[timeKey]) || undefined) : undefined,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : funnelData;
  if (!data.length) return { data: funnelData, maxCount };
  return {
    data,
    maxCount: data[0].count,
  };
}
