import type { ExportRow } from '@core/types';
import { findNumericColumn, findStringColumn } from '@core/data';

export interface CalibrationDatum {
  predicted: number;
  observed: number;
  count: number;
  model: string;
}

export const getPredicted = (d: CalibrationDatum) => d.predicted;
export const getObserved = (d: CalibrationDatum) => d.observed;
export const getCount = (d: CalibrationDatum) => d.count;
export const getModel = (d: CalibrationDatum) => d.model;

// Model A: well-calibrated loan default predictor
const modelA: CalibrationDatum[] = [
  { predicted: 0.05, observed: 0.04, count: 1850, model: 'Random Forest' },
  { predicted: 0.15, observed: 0.14, count: 1420, model: 'Random Forest' },
  { predicted: 0.25, observed: 0.23, count: 980, model: 'Random Forest' },
  { predicted: 0.35, observed: 0.33, count: 720, model: 'Random Forest' },
  { predicted: 0.45, observed: 0.47, count: 540, model: 'Random Forest' },
  { predicted: 0.55, observed: 0.54, count: 410, model: 'Random Forest' },
  { predicted: 0.65, observed: 0.62, count: 320, model: 'Random Forest' },
  { predicted: 0.75, observed: 0.73, count: 250, model: 'Random Forest' },
  { predicted: 0.85, observed: 0.82, count: 200, model: 'Random Forest' },
  { predicted: 0.95, observed: 0.91, count: 150, model: 'Random Forest' },
];

// Model B: overconfident — observed < predicted for high-confidence bins
const modelB: CalibrationDatum[] = [
  { predicted: 0.05, observed: 0.07, count: 1900, model: 'Neural Net' },
  { predicted: 0.15, observed: 0.18, count: 1350, model: 'Neural Net' },
  { predicted: 0.25, observed: 0.28, count: 890, model: 'Neural Net' },
  { predicted: 0.35, observed: 0.35, count: 680, model: 'Neural Net' },
  { predicted: 0.45, observed: 0.42, count: 510, model: 'Neural Net' },
  { predicted: 0.55, observed: 0.48, count: 380, model: 'Neural Net' },
  { predicted: 0.65, observed: 0.52, count: 290, model: 'Neural Net' },
  { predicted: 0.75, observed: 0.58, count: 220, model: 'Neural Net' },
  { predicted: 0.85, observed: 0.65, count: 180, model: 'Neural Net' },
  { predicted: 0.95, observed: 0.72, count: 130, model: 'Neural Net' },
];

const staticData = [...modelA, ...modelB];

export function toExportRows(): ExportRow[] {
  return staticData.map((d) => ({
    Predicted: d.predicted,
    Observed: d.observed,
    Count: d.count,
    Model: d.model,
  }));
}

export function fromExportRows(rows: ExportRow[]): CalibrationDatum[] {
  if (!rows.length) return [];
  const predKey = findNumericColumn(rows, ['predicted', 'mean_predicted', 'prob']);
  const obsKey = findNumericColumn(rows, ['observed', 'fraction_positive', 'actual']);
  const countKey = findNumericColumn(rows, ['count', 'n', 'samples', 'bin_size']);
  const modelKey = findStringColumn(rows, ['model', 'classifier', 'name']);
  if (!predKey || !obsKey || !countKey || !modelKey) return [];
  return rows.map((row) => ({
    predicted: Number(row[predKey] ?? 0) || 0,
    observed: Number(row[obsKey] ?? 0) || 0,
    count: Number(row[countKey] ?? 0) || 0,
    model: String(row[modelKey] ?? ''),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : staticData;
  const models = [...new Set(data.map(getModel))];
  const grouped: Record<string, CalibrationDatum[]> = {};
  for (const m of models) {
    grouped[m] = data.filter((d) => d.model === m).sort((a, b) => a.predicted - b.predicted);
  }
  const maxCount = Math.max(...data.map(getCount));
  return { data, models, seriesData: grouped, maxCount };
}
