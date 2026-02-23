import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface CorrelationMatrixChartDatum {
  row: number;
  col: number;
  rowLabel: string;
  colLabel: string;
  value: number;
}

/** @deprecated Use CorrelationMatrixChartDatum */
export type CorrelationCell = CorrelationMatrixChartDatum;

export const assetClasses = [
  'US Equity',
  'Intl Equity',
  'EM Equity',
  'US Bonds',
  'Corp Bonds',
  'Real Estate',
  'Commodities',
  'Gold',
];

/**
 * 8x8 correlation matrix with realistic financial correlations.
 * Matrix is symmetric with 1.00 on the diagonal.
 */
const correlationValues: number[][] = [
  //  USEq  IntlEq  EM    USBd  Corp  REIT  Comm  Gold
  [  1.00,  0.87,  0.76, -0.25, 0.12,  0.58,  0.18,  0.02],
  [  0.87,  1.00,  0.82, -0.18, 0.15,  0.52,  0.25,  0.08],
  [  0.76,  0.82,  1.00, -0.15, 0.10,  0.42,  0.32,  0.12],
  [ -0.25, -0.18, -0.15,  1.00, 0.75, -0.05, -0.12,  0.35],
  [  0.12,  0.15,  0.10,  0.75, 1.00,  0.22,  0.05,  0.18],
  [  0.58,  0.52,  0.42, -0.05, 0.22,  1.00,  0.15,  0.08],
  [  0.18,  0.25,  0.32, -0.12, 0.05,  0.15,  1.00,  0.42],
  [  0.02,  0.08,  0.12,  0.35, 0.18,  0.08,  0.42,  1.00],
];

/* ── Build flat cell array ─────────────────────────────────────────── */

export const correlationMatrixChartData: CorrelationMatrixChartDatum[] = [];
for (let r = 0; r < assetClasses.length; r++) {
  for (let c = 0; c < assetClasses.length; c++) {
    correlationMatrixChartData.push({
      row: r,
      col: c,
      rowLabel: assetClasses[r],
      colLabel: assetClasses[c],
      value: correlationValues[r][c],
    });
  }
}

/** @deprecated Use correlationMatrixChartData */
export const cells = correlationMatrixChartData;

export const matrixSize = assetClasses.length;

/* ── Accessors ─────────────────────────────────────────────────────── */

export const getRow = (d: CorrelationMatrixChartDatum) => d.row;
export const getCol = (d: CorrelationMatrixChartDatum) => d.col;
export const getValue = (d: CorrelationMatrixChartDatum) => d.value;

/* ── Export ─────────────────────────────────────────────────────────── */

export function toExportRows(): ExportRow[] {
  return assetClasses.map((rowLabel, r) => {
    const row: ExportRow = { Asset: rowLabel };
    assetClasses.forEach((colLabel, c) => {
      row[colLabel] = correlationValues[r][c];
    });
    return row;
  });
}

export function fromExportRows(rows: ExportRow[]): CorrelationMatrixChartDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['rowlabel']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  const colLabelKey = findStringColumn(rows, ['collabel', 'column']);
  return rows.map(row => ({
    rowLabel: String(row[labelKey] ?? ''),
    colLabel: colLabelKey ? String(row[colLabelKey] ?? '') : '',
    row: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    col: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    value: Number(row[numCols[2] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : correlationMatrixChartData;
  const labels = extRows
    ? [...new Set(data.map(d => d.rowLabel))]
    : assetClasses;
  return {
    cells: data,
    assetClasses: labels,
    matrixSize: labels.length,
  };
}
