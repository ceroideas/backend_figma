import type { ExportRow } from '@core/types';
import { remainingNumericColumns } from '@core/data';

export interface GaugeDatum {
  score: number;
  max: number;
  zones: Array<{
    min: number;
    max: number;
    label: string;
  }>;
}

export const gaugeData: GaugeDatum = {
  score: 72,
  max: 100,
  zones: [
    { min: 0, max: 40, label: 'Poor' },
    { min: 40, max: 70, label: 'Fair' },
    { min: 70, max: 100, label: 'Good' },
  ],
};

export const getScore = (d: GaugeDatum) => d.score;
export const getMax = (d: GaugeDatum) => d.max;
export const getZones = (d: GaugeDatum) => d.zones;

export function toExportRows(): ExportRow[] {
  return [
    {
      Score: gaugeData.score,
      Maximum: gaugeData.max,
      Percentage: Math.round((gaugeData.score / gaugeData.max) * 1000) / 10,
      Zone: gaugeData.zones.find(z => gaugeData.score >= z.min && gaugeData.score <= z.max)?.label || 'Unknown',
    },
  ];
}

export function fromExportRows(rows: ExportRow[]): GaugeDatum[] {
  if (!rows.length) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    score: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    max: Number(row[numCols[1] ?? ''] ?? 0) || 100,
    zones: [],
  } as GaugeDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : [gaugeData];
  return {
    gaugeData: data[0] ?? gaugeData,
  };
}
