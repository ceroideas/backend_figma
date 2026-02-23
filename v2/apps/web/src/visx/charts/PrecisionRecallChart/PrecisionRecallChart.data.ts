import type { ExportRow } from '@core/types';
import { findNumericColumn, findStringColumn } from '@core/data';

export interface PrecisionRecallDatum {
  recall: number;
  precision: number;
  model: string;
}

export const getRecall = (d: PrecisionRecallDatum) => d.recall;
export const getPrecision = (d: PrecisionRecallDatum) => d.precision;
export const getModel = (d: PrecisionRecallDatum) => d.model;

// Model A: strong fraud detector (AUC ~0.85)
const modelA: PrecisionRecallDatum[] = [
  { recall: 0.0, precision: 1.0, model: 'Gradient Boost' },
  { recall: 0.05, precision: 0.98, model: 'Gradient Boost' },
  { recall: 0.1, precision: 0.96, model: 'Gradient Boost' },
  { recall: 0.2, precision: 0.94, model: 'Gradient Boost' },
  { recall: 0.3, precision: 0.92, model: 'Gradient Boost' },
  { recall: 0.4, precision: 0.89, model: 'Gradient Boost' },
  { recall: 0.5, precision: 0.86, model: 'Gradient Boost' },
  { recall: 0.6, precision: 0.82, model: 'Gradient Boost' },
  { recall: 0.65, precision: 0.78, model: 'Gradient Boost' },
  { recall: 0.7, precision: 0.74, model: 'Gradient Boost' },
  { recall: 0.75, precision: 0.69, model: 'Gradient Boost' },
  { recall: 0.8, precision: 0.62, model: 'Gradient Boost' },
  { recall: 0.85, precision: 0.54, model: 'Gradient Boost' },
  { recall: 0.9, precision: 0.44, model: 'Gradient Boost' },
  { recall: 0.95, precision: 0.32, model: 'Gradient Boost' },
  { recall: 1.0, precision: 0.18, model: 'Gradient Boost' },
];

// Model B: weaker model (AUC ~0.72)
const modelB: PrecisionRecallDatum[] = [
  { recall: 0.0, precision: 0.95, model: 'Logistic Reg' },
  { recall: 0.05, precision: 0.92, model: 'Logistic Reg' },
  { recall: 0.1, precision: 0.88, model: 'Logistic Reg' },
  { recall: 0.2, precision: 0.82, model: 'Logistic Reg' },
  { recall: 0.3, precision: 0.76, model: 'Logistic Reg' },
  { recall: 0.4, precision: 0.70, model: 'Logistic Reg' },
  { recall: 0.5, precision: 0.63, model: 'Logistic Reg' },
  { recall: 0.6, precision: 0.55, model: 'Logistic Reg' },
  { recall: 0.65, precision: 0.50, model: 'Logistic Reg' },
  { recall: 0.7, precision: 0.44, model: 'Logistic Reg' },
  { recall: 0.75, precision: 0.38, model: 'Logistic Reg' },
  { recall: 0.8, precision: 0.31, model: 'Logistic Reg' },
  { recall: 0.85, precision: 0.25, model: 'Logistic Reg' },
  { recall: 0.9, precision: 0.19, model: 'Logistic Reg' },
  { recall: 0.95, precision: 0.14, model: 'Logistic Reg' },
  { recall: 1.0, precision: 0.10, model: 'Logistic Reg' },
];

const staticData = [...modelA, ...modelB];

/** Compute AUC via trapezoidal integration */
export function computeAUC(points: PrecisionRecallDatum[]): number {
  const sorted = [...points].sort((a, b) => a.recall - b.recall);
  let auc = 0;
  for (let i = 1; i < sorted.length; i++) {
    const dx = sorted[i].recall - sorted[i - 1].recall;
    const avgY = (sorted[i].precision + sorted[i - 1].precision) / 2;
    auc += dx * avgY;
  }
  return Math.round(auc * 1000) / 1000;
}

export function toExportRows(): ExportRow[] {
  return staticData.map((d) => ({
    Recall: d.recall,
    Precision: d.precision,
    Model: d.model,
  }));
}

export function fromExportRows(rows: ExportRow[]): PrecisionRecallDatum[] {
  if (!rows.length) return [];
  const recallKey = findNumericColumn(rows, ['recall', 'tpr', 'sensitivity']);
  const precisionKey = findNumericColumn(rows, ['precision', 'ppv']);
  const modelKey = findStringColumn(rows, ['model', 'classifier', 'name']);
  if (!recallKey || !precisionKey || !modelKey) return [];
  return rows.map((row) => ({
    recall: Number(row[recallKey] ?? 0) || 0,
    precision: Number(row[precisionKey] ?? 0) || 0,
    model: String(row[modelKey] ?? ''),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : staticData;
  const models = [...new Set(data.map(getModel))];
  const grouped: Record<string, PrecisionRecallDatum[]> = {};
  const aucMap: Record<string, number> = {};
  for (const m of models) {
    grouped[m] = data.filter((d) => d.model === m).sort((a, b) => a.recall - b.recall);
    aucMap[m] = computeAUC(grouped[m]);
  }
  return { data, models, seriesData: grouped, aucMap };
}
