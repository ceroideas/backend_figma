import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface ConfusionMatrixDatum {
  predicted: string;
  actual: string;
  value: number;
}

/** @deprecated Use ConfusionMatrixDatum */
export type ConfusionCell = ConfusionMatrixDatum;

export const classLabels = ['Cat', 'Dog', 'Bird', 'Fish'];

/**
 * 4x4 confusion matrix for a multiclass image classifier.
 * Rows = actual class, Columns = predicted class.
 * Diagonal entries are correct predictions; off-diagonal are misclassifications.
 */
const matrix: number[][] = [
  // Predicted → Cat  Dog  Bird Fish
  [             42,   5,   2,   1 ], // Actual Cat
  [              3,  38,   4,   5 ], // Actual Dog
  [              1,   3,  44,   2 ], // Actual Bird
  [              0,   4,   1,  45 ], // Actual Fish
];

export const confusionData: ConfusionCell[] = matrix.flatMap(
  (rowValues, rowIndex) =>
    rowValues.map((value, colIndex) => ({
      actual: classLabels[rowIndex],
      predicted: classLabels[colIndex],
      value,
    })),
);

export const maxValue = Math.max(...confusionData.map((d) => d.value));

export const getActual = (d: ConfusionCell) => d.actual;
export const getPredicted = (d: ConfusionCell) => d.predicted;
export const getValue = (d: ConfusionCell) => d.value;

export function toExportRows(): ExportRow[] {
  return confusionData.map((d) => ({
    Actual: d.actual,
    Predicted: d.predicted,
    Count: d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): ConfusionCell[] {
  if (!rows.length) return [];
  const actualKey = findStringColumn(rows, ['actual', 'true', 'real', 'ground truth', 'label']);
  const predictedKey = findStringColumn(rows, ['predicted', 'prediction', 'pred', 'classified', 'output']);
  const valueKey = findNumericColumn(rows, ['count', 'value', 'amount', 'total', 'score', 'frequency', 'size']);
  if (!actualKey || !predictedKey || !valueKey) return [];
  return rows.map(row => ({
    actual: String(row[actualKey] ?? ''),
    predicted: String(row[predictedKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : confusionData;
  return {
    confusionData: data,
    maxValue: Math.max(...data.map((d) => d.value)),
  };
}
