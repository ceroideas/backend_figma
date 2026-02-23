import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface CorrelationMatrixDatum {
  row: string;
  col: string;
  value: number; // -1 to 1
}

/** @deprecated Use CorrelationMatrixDatum */
export type CorrelationCell = CorrelationMatrixDatum;

export const variables = [
  'Revenue',
  'Marketing Spend',
  'Headcount',
  'Customer Satisfaction',
  'Churn Rate',
  'NPS Score',
];

/**
 * Realistic 6x6 symmetric correlation matrix.
 * Diagonal is always 1.0; off-diagonal values range from -1 to 1.
 */
const matrix: number[][] = [
  //  Rev    Mktg   HC     CSat   Churn  NPS
  [  1.00,  0.82,  0.68,  0.45, -0.65,  0.52 ], // Revenue
  [  0.82,  1.00,  0.55,  0.38, -0.48,  0.41 ], // Marketing Spend
  [  0.68,  0.55,  1.00,  0.30, -0.35,  0.28 ], // Headcount
  [  0.45,  0.38,  0.30,  1.00, -0.78,  0.91 ], // Customer Satisfaction
  [ -0.65, -0.48, -0.35, -0.78,  1.00, -0.72 ], // Churn Rate
  [  0.52,  0.41,  0.28,  0.91, -0.72,  1.00 ], // NPS Score
];

export const correlationData: CorrelationMatrixDatum[] = matrix.flatMap(
  (rowValues, rowIndex) =>
    rowValues.map((value, colIndex) => ({
      row: variables[rowIndex],
      col: variables[colIndex],
      value,
    })),
);

export const getRow = (d: CorrelationMatrixDatum) => d.row;
export const getCol = (d: CorrelationMatrixDatum) => d.col;
export const getValue = (d: CorrelationMatrixDatum) => d.value;

export function toExportRows(): ExportRow[] {
  return correlationData.map((d) => ({
    Row: d.row,
    Column: d.col,
    Correlation: d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): CorrelationMatrixDatum[] {
  if (!rows.length) return [];
  const rowKey = findStringColumn(rows, ['row', 'category', 'label', 'name']);
  const colKey = findColumn(rows, ['column', 'col', 'metric', 'period'], v => typeof v === 'string');
  const valKey = findNumericColumn(rows, ['correlation', 'value', 'score', 'count', 'amount']);
  if (!rowKey || !colKey || !valKey) return [];
  return rows.map(row => ({
    row: String(row[rowKey] ?? ''),
    col: String(row[colKey] ?? ''),
    value: Number(row[valKey] ?? 0),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : correlationData;
  const vars = extRows
    ? [...new Set(data.map(getRow))]
    : variables;
  return {
    correlationData: data,
    variables: vars,
  };
}
