import type { ExportRow } from '@core/types';
import { findNumericColumn } from '@core/data';

export interface StemLeafDatum {
  stem: number;
  leaves: number[];
}

export type StemLeafRow = StemLeafDatum;

// Test scores data - 30 numeric values between 45 and 98
export const rawScores: number[] = [
  45, 47, 48,
  51, 53, 55, 57, 58,
  61, 62, 64, 65, 67, 68, 69,
  71, 72, 73, 75, 76, 78,
  81, 83, 85, 87, 88,
  91, 93, 95, 98,
].sort((a, b) => a - b);

// Group by tens digit (stem)
const stemMap = new Map<number, number[]>();
for (const score of rawScores) {
  const stem = Math.floor(score / 10);
  const leaf = score % 10;
  if (!stemMap.has(stem)) stemMap.set(stem, []);
  stemMap.get(stem)!.push(leaf);
}

export const stemLeafData: StemLeafRow[] = Array.from(stemMap.entries())
  .sort(([a], [b]) => a - b)
  .map(([stem, leaves]) => ({
    stem,
    leaves: leaves.sort((a, b) => a - b),
  }));

export const getStem = (d: StemLeafRow) => d.stem;
export const getLeaves = (d: StemLeafRow) => d.leaves;

export const maxLeafCount = Math.max(...stemLeafData.map((d) => d.leaves.length));

export function toExportRows(): ExportRow[] {
  return rawScores.map((score) => ({
    Score: score,
    Stem: Math.floor(score / 10),
    Leaf: score % 10,
  }));
}

export function fromExportRows(rows: ExportRow[]): StemLeafRow[] {
  if (!rows.length) return [];
  // Use heuristic matching to find a numeric score/value column
  const scoreCol = findNumericColumn(rows, ['score', 'value', 'number', 'data']);
  if (!scoreCol) return [];
  // Re-derive stem-leaf from raw scores
  const scores = rows.map(r => Number(r[scoreCol]) || 0).sort((a, b) => a - b);
  const stemMap = new Map<number, number[]>();
  for (const score of scores) {
    const stem = Math.floor(score / 10);
    const leaf = score % 10;
    if (!stemMap.has(stem)) stemMap.set(stem, []);
    stemMap.get(stem)!.push(leaf);
  }
  return Array.from(stemMap.entries())
    .sort(([a], [b]) => a - b)
    .map(([stem, leaves]) => ({ stem, leaves: leaves.sort((a, b) => a - b) }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : stemLeafData;
  return {
    stemLeafData: data,
    maxLeafCount: Math.max(...data.map((d) => d.leaves.length)),
  };
}
