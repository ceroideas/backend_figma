import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, stringColumns } from '@core/data';

export interface HarveyBallDatum {
  feature: string;
  criteria: string;
  /** Completion level: 0, 25, 50, 75, or 100 */
  value: 0 | 25 | 50 | 75 | 100;
}

export const features = [
  'Ease of Use',
  'Performance',
  'Security',
  'Scalability',
  'Documentation',
  'API Coverage',
  'Cost Efficiency',
  'Community Support',
] as const;

export const criteria = [
  'Product A',
  'Product B',
  'Product C',
  'Product D',
] as const;

export const harveyBallData: HarveyBallDatum[] = [
  // Ease of Use
  { feature: 'Ease of Use',        criteria: 'Product A', value: 100 },
  { feature: 'Ease of Use',        criteria: 'Product B', value: 75 },
  { feature: 'Ease of Use',        criteria: 'Product C', value: 50 },
  { feature: 'Ease of Use',        criteria: 'Product D', value: 25 },
  // Performance
  { feature: 'Performance',        criteria: 'Product A', value: 75 },
  { feature: 'Performance',        criteria: 'Product B', value: 100 },
  { feature: 'Performance',        criteria: 'Product C', value: 75 },
  { feature: 'Performance',        criteria: 'Product D', value: 50 },
  // Security
  { feature: 'Security',           criteria: 'Product A', value: 50 },
  { feature: 'Security',           criteria: 'Product B', value: 75 },
  { feature: 'Security',           criteria: 'Product C', value: 100 },
  { feature: 'Security',           criteria: 'Product D', value: 75 },
  // Scalability
  { feature: 'Scalability',        criteria: 'Product A', value: 100 },
  { feature: 'Scalability',        criteria: 'Product B', value: 50 },
  { feature: 'Scalability',        criteria: 'Product C', value: 75 },
  { feature: 'Scalability',        criteria: 'Product D', value: 100 },
  // Documentation
  { feature: 'Documentation',      criteria: 'Product A', value: 75 },
  { feature: 'Documentation',      criteria: 'Product B', value: 25 },
  { feature: 'Documentation',      criteria: 'Product C', value: 50 },
  { feature: 'Documentation',      criteria: 'Product D', value: 0 },
  // API Coverage
  { feature: 'API Coverage',       criteria: 'Product A', value: 50 },
  { feature: 'API Coverage',       criteria: 'Product B', value: 100 },
  { feature: 'API Coverage',       criteria: 'Product C', value: 25 },
  { feature: 'API Coverage',       criteria: 'Product D', value: 75 },
  // Cost Efficiency
  { feature: 'Cost Efficiency',    criteria: 'Product A', value: 25 },
  { feature: 'Cost Efficiency',    criteria: 'Product B', value: 50 },
  { feature: 'Cost Efficiency',    criteria: 'Product C', value: 100 },
  { feature: 'Cost Efficiency',    criteria: 'Product D', value: 75 },
  // Community Support
  { feature: 'Community Support',  criteria: 'Product A', value: 75 },
  { feature: 'Community Support',  criteria: 'Product B', value: 75 },
  { feature: 'Community Support',  criteria: 'Product C', value: 50 },
  { feature: 'Community Support',  criteria: 'Product D', value: 25 },
];

export const getFeature = (d: HarveyBallDatum) => d.feature;
export const getCriteria = (d: HarveyBallDatum) => d.criteria;
export const getValue = (d: HarveyBallDatum) => d.value;

export function toExportRows(): ExportRow[] {
  return harveyBallData.map((d) => ({
    Feature: d.feature,
    Criteria: d.criteria,
    'Completion (%)': d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): HarveyBallDatum[] {
  if (!rows.length) return [];
  const strCols = stringColumns(rows);
  const featureCol = findStringColumn(rows, ['feature', 'row', 'attribute', 'category']) ?? strCols[0] ?? '';
  const criteriaCol = strCols.find(c => c !== featureCol) ?? findStringColumn(rows, ['criteria', 'product', 'column', 'item']) ?? '';
  const valueCol = findNumericColumn(rows, ['value', 'completion', 'score', 'percent', 'pct']) ?? '';
  return rows.map(row => {
    const raw = Number(row[valueCol] ?? 0);
    const clamped = Math.max(0, Math.min(100, Math.round(raw / 25) * 25)) as 0 | 25 | 50 | 75 | 100;
    return {
      feature: String(row[featureCol] ?? ''),
      criteria: String(row[criteriaCol] ?? ''),
      value: clamped,
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : harveyBallData;
  const derivedFeatures = [...new Set(data.map(getFeature))];
  const derivedCriteria = [...new Set(data.map(getCriteria))];
  return {
    harveyBallData: data,
    features: derivedFeatures,
    criteria: derivedCriteria,
  };
}
