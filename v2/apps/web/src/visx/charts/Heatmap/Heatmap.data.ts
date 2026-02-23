import datasets from '../../core/data/datasets.json';
import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface HeatmapDatum {
  row: string;
  col: string;
  rowIndex: number;
  colIndex: number;
  value: number;
}

const raw = datasets.matrix.activity;

export const rows: string[] = raw.rows;
export const cols: string[] = raw.cols;

export const heatmapData: HeatmapDatum[] = raw.values.flatMap(
  (rowValues, rowIndex) =>
    rowValues.map((value, colIndex) => ({
      row: rows[rowIndex],
      col: cols[colIndex],
      rowIndex,
      colIndex,
      value,
    })),
);

export const maxValue = Math.max(...heatmapData.map((d) => d.value));

export const getRow = (d: HeatmapDatum) => d.row;
export const getCol = (d: HeatmapDatum) => d.col;
export const getValue = (d: HeatmapDatum) => d.value;

export function toExportRows(): ExportRow[] {
  return heatmapData.map((d) => ({
    Row: d.row,
    Column: d.col,
    Value: d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): HeatmapDatum[] {
  if (!rows.length) return [];
  const rowKey = findStringColumn(rows, ['row', 'category', 'label', 'name']);
  const colKey = findColumn(rows, ['column', 'col', 'metric', 'period'], v => typeof v === 'string');
  const valKey = findNumericColumn(rows, ['value', 'score', 'count', 'amount']);
  if (!rowKey || !colKey || !valKey) return [];
  const rowNames = [...new Set(rows.map(r => String(r[rowKey])))];
  const colNames = [...new Set(rows.map(r => String(r[colKey])))];
  return rows.map(row => ({
    row: String(row[rowKey] ?? ''),
    col: String(row[colKey] ?? ''),
    rowIndex: rowNames.indexOf(String(row[rowKey])),
    colIndex: colNames.indexOf(String(row[colKey])),
    value: Number(row[valKey] ?? 0) || 0,
  } as HeatmapDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : heatmapData;
  const uniqueRows = [...new Set(data.map(d => d.row))];
  const uniqueCols = [...new Set(data.map(d => d.col))];
  return {
    heatmapData: data,
    rows: uniqueRows,
    cols: uniqueCols,
    maxValue: Math.max(...data.map(d => d.value)),
  };
}
