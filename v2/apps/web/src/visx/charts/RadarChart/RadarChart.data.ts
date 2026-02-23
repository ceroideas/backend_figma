import datasets from '../../core/data/datasets.json';
import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface RadarDatum {
  axis: string;
  A: number;
  B: number;
}

const raw = datasets.radar.skills;

export const radarData: RadarDatum[] = raw.map((d) => ({
  axis: d.axis,
  A: d.A,
  B: d.B,
}));

export const axes = radarData.map((d) => d.axis);
export const seriesKeys = ['A', 'B'] as const;

export function toExportRows(): ExportRow[] {
  return raw.map((d) => ({
    Axis: d.axis,
    A: d.A,
    B: d.B,
  }));
}

export function fromExportRows(rows: ExportRow[]): RadarDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    axis: strCol ? String(row[strCol] ?? '') : '',
    A: Number(row[numCols[0]] ?? 0),
    B: Number(row[numCols[1]] ?? 0),

  } as RadarDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : radarData;
  return {
    radarData: data,
    axes: data.map((d) => d.axis),
  };
}
