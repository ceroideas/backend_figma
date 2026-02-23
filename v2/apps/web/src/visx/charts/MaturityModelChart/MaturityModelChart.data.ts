import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface MaturityModelDatum {
  dimension: string;
  current: number;  // 1-5
  target: number;   // 1-5
}

export const maturityLevels = ['Initial', 'Developing', 'Defined', 'Managed', 'Optimizing'] as const;

export const maturityData: MaturityModelDatum[] = [
  { dimension: 'Strategy', current: 3, target: 5 },
  { dimension: 'Technology', current: 2, target: 4 },
  { dimension: 'Data', current: 2, target: 5 },
  { dimension: 'Process', current: 4, target: 5 },
  { dimension: 'People', current: 3, target: 4 },
  { dimension: 'Culture', current: 2, target: 4 },
];

export const NUM_AXES = maturityData.length;
export const MAX_LEVEL = 5;
export const RINGS = [1, 2, 3, 4, 5];

export const getDimension = (d: MaturityModelDatum) => d.dimension;
export const getCurrent = (d: MaturityModelDatum) => d.current;
export const getTarget = (d: MaturityModelDatum) => d.target;

export function toExportRows(): ExportRow[] {
  return maturityData.map((d) => ({
    'Dimension': d.dimension,
    'Current Level': d.current,
    'Current Label': maturityLevels[d.current - 1],
    'Target Level': d.target,
    'Target Label': maturityLevels[d.target - 1],
    'Gap': d.target - d.current,
  }));
}

export function fromExportRows(rows: ExportRow[]): MaturityModelDatum[] {
  if (!rows.length) return [];
  const strCol = findStringColumn(rows, ['dimension', 'capability', 'area', 'category', 'name']);
  const numCols = numericColumns(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    dimension: strCol ? String(row[strCol] ?? '') : '',
    current: Number(row[numCols[0]] ?? 0),
    target: Number(row[numCols[1]] ?? 0),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : maturityData;
  return {
    maturityData: data,
    NUM_AXES: data.length,
  };
}
