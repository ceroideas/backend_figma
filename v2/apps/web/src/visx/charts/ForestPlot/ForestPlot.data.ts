import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface ForestDatum {
  study: string;
  effect: number;
  ciLower: number;
  ciUpper: number;
  weight: number;
}

export const forestData: ForestDatum[] = [
  { study: 'Smith et al. 2019', effect: 0.35, ciLower: 0.12, ciUpper: 0.58, weight: 14.2 },
  { study: 'Johnson 2020', effect: 0.52, ciLower: 0.28, ciUpper: 0.76, weight: 12.8 },
  { study: 'Lee & Park 2020', effect: 0.18, ciLower: -0.10, ciUpper: 0.46, weight: 10.5 },
  { study: 'Garcia et al. 2021', effect: 0.41, ciLower: 0.22, ciUpper: 0.60, weight: 16.1 },
  { study: 'Chen 2021', effect: 0.29, ciLower: 0.05, ciUpper: 0.53, weight: 11.9 },
  { study: 'Patel et al. 2022', effect: 0.63, ciLower: 0.38, ciUpper: 0.88, weight: 9.7 },
  { study: 'Williams 2022', effect: 0.15, ciLower: -0.12, ciUpper: 0.42, weight: 11.3 },
  { study: 'Kim & Tanaka 2023', effect: 0.47, ciLower: 0.25, ciUpper: 0.69, weight: 13.5 },
];

// Weighted overall effect
const totalWeight = forestData.reduce((s, d) => s + d.weight, 0);
export const overallEffect = forestData.reduce((s, d) => s + d.effect * d.weight, 0) / totalWeight;
// Approximate overall CI (simplified)
export const overallCILower = overallEffect - 0.12;
export const overallCIUpper = overallEffect + 0.12;

export const getStudy = (d: ForestDatum) => d.study;
export const getEffect = (d: ForestDatum) => d.effect;
export const getCILower = (d: ForestDatum) => d.ciLower;
export const getCIUpper = (d: ForestDatum) => d.ciUpper;
export const getWeight = (d: ForestDatum) => d.weight;

const allValues = forestData.flatMap((d) => [d.ciLower, d.ciUpper]);
const minVal = Math.min(...allValues, overallCILower);
const maxVal = Math.max(...allValues, overallCIUpper);
const pad = (maxVal - minVal) * 0.15;
export const xDomain: [number, number] = [minVal - pad, maxVal + pad];
export const yDomain: string[] = [...forestData.map((d) => d.study), 'Overall'];

export const maxWeight = Math.max(...forestData.map((d) => d.weight));

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = forestData.map((d) => ({
    Study: d.study,
    'Effect Size': d.effect,
    'CI Lower': d.ciLower,
    'CI Upper': d.ciUpper,
    'Weight (%)': d.weight,
  }));
  rows.push({
    Study: 'Overall',
    'Effect Size': Math.round(overallEffect * 1000) / 1000,
    'CI Lower': Math.round(overallCILower * 1000) / 1000,
    'CI Upper': Math.round(overallCIUpper * 1000) / 1000,
    'Weight (%)': 100,
  });
  return rows;
}

export function fromExportRows(rows: ExportRow[]): ForestDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['study']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    study: String(row[labelKey] ?? ''),
    effect: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    ciLower: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    ciUpper: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    weight: Number(row[numCols[3] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : forestData;
  const tw = data.reduce((s, d) => s + d.weight, 0);
  const oe = tw > 0 ? data.reduce((s, d) => s + d.effect * d.weight, 0) / tw : 0;
  const oLower = oe - 0.12;
  const oUpper = oe + 0.12;
  const allValues = data.flatMap((d) => [d.ciLower, d.ciUpper]);
  const minVal = Math.min(...allValues, oLower);
  const maxVal = Math.max(...allValues, oUpper);
  const pad = (maxVal - minVal) * 0.15;
  return {
    forestData: data,
    overallEffect: oe,
    overallCILower: oLower,
    overallCIUpper: oUpper,
    xDomain: [minVal - pad, maxVal + pad] as [number, number],
    yDomain: [...data.map((d) => d.study), 'Overall'],
    maxWeight: Math.max(...data.map((d) => d.weight)),
  };
}
