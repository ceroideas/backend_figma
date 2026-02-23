import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface SlopeDatum {
  company: string;
  score2023: number;
  score2024: number;
}

export const slopeData: SlopeDatum[] = [
  { company: 'TechCorp', score2023: 85, score2024: 92 },
  { company: 'InnovateLabs', score2023: 78, score2024: 74 },
  { company: 'DataSystems', score2023: 90, score2024: 88 },
  { company: 'CloudFirst', score2023: 72, score2024: 85 },
  { company: 'NextGen', score2023: 88, score2024: 90 },
  { company: 'AlphaTech', score2023: 65, score2024: 68 },
  { company: 'BetaSoft', score2023: 95, score2024: 82 },
  { company: 'GammaCorp', score2023: 80, score2024: 80 },
];

export const getCompany = (d: SlopeDatum) => d.company;
export const getScore2023 = (d: SlopeDatum) => d.score2023;
export const getScore2024 = (d: SlopeDatum) => d.score2024;
export const getChange = (d: SlopeDatum) => d.score2024 - d.score2023;

const allScores = slopeData.flatMap((d) => [d.score2023, d.score2024]);
export const scoreDomain: [number, number] = [
  Math.min(...allScores) - 5,
  Math.max(...allScores) + 5,
];

export function toExportRows(): ExportRow[] {
  return slopeData.map((d) => ({
    Company: d.company,
    '2023 Score': d.score2023,
    '2024 Score': d.score2024,
    Change: getChange(d),
  }));
}

export function fromExportRows(rows: ExportRow[]): SlopeDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    company: strCol ? String(row[strCol] ?? '') : '',
    score2023: Number(row[numCols[0]] ?? 0),
    score2024: Number(row[numCols[1]] ?? 0),

  } as SlopeDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : slopeData;
  const allScores = data.flatMap((d) => [d.score2023, d.score2024]);
  return {
    slopeData: data,
    scoreDomain: [
  Math.min(...allScores) - 5,
  Math.max(...allScores) + 5,
],
  };
}
