import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface ROCDatum {
  fpr: number;
  tpr: number;
}

export const rocData: ROCDatum[] = [
  { fpr: 0.0, tpr: 0.0 },
  { fpr: 0.01, tpr: 0.12 },
  { fpr: 0.03, tpr: 0.28 },
  { fpr: 0.05, tpr: 0.39 },
  { fpr: 0.08, tpr: 0.48 },
  { fpr: 0.10, tpr: 0.55 },
  { fpr: 0.14, tpr: 0.63 },
  { fpr: 0.18, tpr: 0.69 },
  { fpr: 0.22, tpr: 0.74 },
  { fpr: 0.27, tpr: 0.79 },
  { fpr: 0.32, tpr: 0.83 },
  { fpr: 0.38, tpr: 0.86 },
  { fpr: 0.44, tpr: 0.89 },
  { fpr: 0.50, tpr: 0.91 },
  { fpr: 0.57, tpr: 0.93 },
  { fpr: 0.64, tpr: 0.95 },
  { fpr: 0.72, tpr: 0.96 },
  { fpr: 0.80, tpr: 0.97 },
  { fpr: 0.90, tpr: 0.99 },
  { fpr: 1.0, tpr: 1.0 },
];

export const diagonalData: ROCDatum[] = [
  { fpr: 0.0, tpr: 0.0 },
  { fpr: 1.0, tpr: 1.0 },
];

export const getFPR = (d: ROCDatum) => d.fpr;
export const getTPR = (d: ROCDatum) => d.tpr;

// Approximate AUC using trapezoidal rule
export const auc = rocData.reduce((sum, d, i) => {
  if (i === 0) return 0;
  const prev = rocData[i - 1];
  return sum + (d.fpr - prev.fpr) * (d.tpr + prev.tpr) / 2;
}, 0);

export const aucFormatted = auc.toFixed(3);

export function toExportRows(): ExportRow[] {
  return rocData.map((d) => ({
    'False Positive Rate': d.fpr,
    'True Positive Rate': d.tpr,
  }));
}

export function fromExportRows(rows: ExportRow[]): ROCDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    
    fpr: Number(row[numCols[0]] ?? 0),
    tpr: Number(row[numCols[1]] ?? 0),

  } as ROCDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : rocData;
  return {
    rocData: data,
    auc: data.reduce((sum, d, i) => {
  if (i === 0) return 0;
  const prev = data[i - 1];
  return sum + (d.fpr - prev.fpr) * (d.tpr + prev.tpr) / 2;
}, 0),
    aucFormatted: auc.toFixed(3),
  };
}
