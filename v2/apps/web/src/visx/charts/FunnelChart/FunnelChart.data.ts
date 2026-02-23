import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface FunnelDatum {
  stage: string;
  value: number;
}

export const funnelData: FunnelDatum[] = [
  { stage: 'Visitors', value: 10000 },
  { stage: 'Leads', value: 4500 },
  { stage: 'Qualified', value: 2000 },
  { stage: 'Proposals', value: 800 },
  { stage: 'Closed', value: 350 },
];

export const getStage = (d: FunnelDatum) => d.stage;
export const getValue = (d: FunnelDatum) => d.value;

export const maxValue = funnelData[0].value;

export function toExportRows(): ExportRow[] {
  return funnelData.map((d, i) => ({
    Stage: d.stage,
    Value: d.value,
    'Percentage of Total': i === 0 ? 100 : Math.round((d.value / maxValue) * 1000) / 10,
    'Conversion Rate': i === 0 ? 100 : Math.round((d.value / funnelData[i - 1].value) * 1000) / 10,
  }));
}

export function fromExportRows(rows: ExportRow[]): FunnelDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['stage']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    stage: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,

  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : funnelData;
  return {
    funnelData: data,
    maxValue: data[0].value,
  };
}
