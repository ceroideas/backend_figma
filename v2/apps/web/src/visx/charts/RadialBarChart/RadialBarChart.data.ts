import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface RadialBarDatum {
  skill: string;
  score: number;
}

export const radialBarData: RadialBarDatum[] = [
  { skill: 'JavaScript', score: 92 },
  { skill: 'TypeScript', score: 88 },
  { skill: 'React', score: 85 },
  { skill: 'Node.js', score: 78 },
  { skill: 'Python', score: 72 },
  { skill: 'SQL', score: 68 },
  { skill: 'Docker', score: 65 },
  { skill: 'AWS', score: 58 },
];

export const getSkill = (d: RadialBarDatum) => d.skill;
export const getScore = (d: RadialBarDatum) => d.score;

export function toExportRows(): ExportRow[] {
  return radialBarData.map((d) => ({
    Skill: d.skill,
    Score: d.score,
  }));
}

export function fromExportRows(rows: ExportRow[]): RadialBarDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['skill']);
  const valueKey = findNumericColumn(rows, ['score']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    skill: String(row[labelKey] ?? ''),
    score: Number(row[valueKey] ?? 0) || 0,

  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : radialBarData;
  return {
    radialBarData: data,
  };
}
