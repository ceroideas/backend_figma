import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface FeatureImportanceDatum {
  feature: string;
  importance: number;
  stdDev?: number;
}

export const getFeature = (d: FeatureImportanceDatum) => d.feature;
export const getImportance = (d: FeatureImportanceDatum) => d.importance;
export const getStdDev = (d: FeatureImportanceDatum) => d.stdDev;

const staticData: FeatureImportanceDatum[] = [
  { feature: 'Income', importance: 0.48, stdDev: 0.06 },
  { feature: 'Debt Ratio', importance: -0.31, stdDev: 0.04 },
  { feature: 'Employment Years', importance: 0.27 },
  { feature: 'Credit History', importance: 0.24, stdDev: 0.05 },
  { feature: 'Age', importance: 0.19 },
  { feature: 'Missed Payments', importance: -0.17 },
  { feature: 'Loan Amount', importance: -0.14 },
  { feature: 'Account Balance', importance: 0.12 },
  { feature: 'Num Accounts', importance: 0.09, stdDev: 0.03 },
  { feature: 'Region', importance: 0.06 },
  { feature: 'Education', importance: 0.04 },
  { feature: 'Marital Status', importance: -0.02 },
];

export function toExportRows(): ExportRow[] {
  return staticData.map((d) => ({
    Feature: d.feature,
    Importance: d.importance,
    ...(d.stdDev != null ? { 'Std Dev': d.stdDev } : {}),
  }));
}

export function fromExportRows(rows: ExportRow[]): FeatureImportanceDatum[] {
  if (!rows.length) return [];
  const featureKey = findStringColumn(rows, ['feature', 'variable', 'column', 'name']);
  const importanceKey = findNumericColumn(rows, ['importance', 'shap', 'weight', 'coefficient', 'score']);
  if (!featureKey || !importanceKey) return [];
  const stdKey = findNumericColumn(rows, ['std dev', 'stddev', 'std_dev', 'error', 'uncertainty']);
  return rows.map((row) => ({
    feature: String(row[featureKey] ?? ''),
    importance: Number(row[importanceKey] ?? 0) || 0,
    ...(stdKey && row[stdKey] != null ? { stdDev: Number(row[stdKey]) || 0 } : {}),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const raw = extRows ? fromExportRows(extRows) : staticData;
  // Sort by absolute importance descending
  const data = [...raw].sort((a, b) => Math.abs(b.importance) - Math.abs(a.importance));
  const maxAbs = Math.max(...data.map((d) => Math.abs(d.importance) + (d.stdDev ?? 0)));
  const symmetricMax = Math.ceil(maxAbs * 10) / 10; // round up to 1 decimal
  return {
    data,
    yDomain: data.map(getFeature),
    xDomain: [-symmetricMax, symmetricMax] as [number, number],
  };
}
