import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface ForceDatum {
  force: string;
  score: number;       // 1-5
  description: string;
}

export const forcesData: ForceDatum[] = [
  { force: 'Rivalry', score: 4, description: 'Many strong competitors with similar offerings' },
  { force: 'Buyer Power', score: 3, description: 'Moderate switching costs for customers' },
  { force: 'Substitutes', score: 2, description: 'Few direct substitutes available' },
  { force: 'Supplier Power', score: 3, description: 'Moderate supplier concentration' },
  { force: 'New Entrants', score: 4, description: 'Low barriers in adjacent markets' },
];

export const axes = forcesData.map((d) => d.force);
export const scores = forcesData.map((d) => d.score);

export const MAX_SCORE = 5;

/** Threat level based on score */
export function getThreatLevel(score: number): 'Low' | 'Moderate' | 'High' {
  if (score <= 2) return 'Low';
  if (score === 3) return 'Moderate';
  return 'High';
}

export function toExportRows(): ExportRow[] {
  return forcesData.map((d) => ({
    Force: d.force,
    Score: d.score,
    'Threat Level': getThreatLevel(d.score),
    Description: d.description,
  }));
}

export function fromExportRows(rows: ExportRow[]): ForceDatum[] {
  if (!rows.length) return [];
  const forceCol = findStringColumn(rows, ['force', 'factor', 'name', 'label', 'category']);
  const scoreCol = findNumericColumn(rows, ['score', 'value', 'rating', 'level', 'strength']);
  const descCol = findColumn(rows, ['description', 'desc', 'detail', 'note', 'comment'], (v) => typeof v === 'string');
  return rows.map(row => ({
    force: forceCol ? String(row[forceCol] ?? '') : '',
    score: scoreCol ? Number(row[scoreCol] ?? 0) : 0,
    description: descCol ? String(row[descCol] ?? '') : '',
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : forcesData;
  return {
    forcesData: data,
    axes: data.map((d) => d.force),
    scores: data.map((d) => d.score),
  };
}
