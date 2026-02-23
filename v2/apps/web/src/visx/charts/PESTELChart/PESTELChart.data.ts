import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface PESTELDatum {
  category: string;
  score: number;          // 1-10
  subFactors: string[];
}

export const pestelData: PESTELDatum[] = [
  { category: 'Political', score: 7, subFactors: ['Trade policy changes', 'Regulatory environment', 'Political stability'] },
  { category: 'Economic', score: 8, subFactors: ['Inflation trends', 'Exchange rate volatility', 'GDP growth rate'] },
  { category: 'Social', score: 5, subFactors: ['Demographic shifts', 'Remote work adoption'] },
  { category: 'Technological', score: 9, subFactors: ['AI disruption', 'Cloud adoption', 'Cybersecurity threats'] },
  { category: 'Environmental', score: 6, subFactors: ['Carbon regulations', 'Sustainability mandates'] },
  { category: 'Legal', score: 4, subFactors: ['Data privacy laws', 'IP protection', 'Employment regulations'] },
];

export type RiskRating = 'Low' | 'Medium' | 'High';

/** Risk rating based on score */
export function getRiskRating(score: number): RiskRating {
  if (score <= 3) return 'Low';
  if (score <= 6) return 'Medium';
  return 'High';
}

export const getCategory = (d: PESTELDatum) => d.category;
export const getScore = (d: PESTELDatum) => d.score;
export const getSubFactors = (d: PESTELDatum) => d.subFactors;

export function toExportRows(): ExportRow[] {
  return pestelData.map((d) => ({
    Category: d.category,
    'Impact Score': d.score,
    'Risk Rating': getRiskRating(d.score),
    'Sub-Factors': d.subFactors.join('; '),
  }));
}

export function fromExportRows(rows: ExportRow[]): PESTELDatum[] {
  if (!rows.length) return [];
  const strCol = findStringColumn(rows, ['category', 'factor', 'dimension', 'name']);
  const scoreCol = findNumericColumn(rows, ['score', 'impact', 'rating', 'value']);
  const subCol = findColumn(rows, ['sub-factors', 'subfactors', 'factors', 'details', 'description']);
  return rows.map((row) => ({
    category: strCol ? String(row[strCol] ?? '') : '',
    score: scoreCol ? Number(row[scoreCol] ?? 0) : 0,
    subFactors: subCol
      ? String(row[subCol] ?? '').split(/[;,]/).map((s) => s.trim()).filter(Boolean)
      : [],
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : pestelData;
  const categories = data.map(getCategory);
  return {
    pestelData: data,
    categories,
  };
}
