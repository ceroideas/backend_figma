import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface DivergingDatum {
  question: string;
  stronglyDisagree: number;
  disagree: number;
  neutral: number;
  agree: number;
  stronglyAgree: number;
}

export const divergingData: DivergingDatum[] = [
  { question: 'Work-life balance is good', stronglyDisagree: 5, disagree: 10, neutral: 12, agree: 38, stronglyAgree: 35 },
  { question: 'Management communicates well', stronglyDisagree: 12, disagree: 18, neutral: 15, agree: 32, stronglyAgree: 23 },
  { question: 'I feel valued', stronglyDisagree: 8, disagree: 14, neutral: 18, agree: 35, stronglyAgree: 25 },
  { question: 'Career growth opportunities', stronglyDisagree: 15, disagree: 22, neutral: 20, agree: 28, stronglyAgree: 15 },
  { question: 'Team collaboration', stronglyDisagree: 4, disagree: 8, neutral: 10, agree: 40, stronglyAgree: 38 },
  { question: 'Fair compensation', stronglyDisagree: 18, disagree: 25, neutral: 17, agree: 25, stronglyAgree: 15 },
  { question: 'Office environment', stronglyDisagree: 6, disagree: 11, neutral: 14, agree: 36, stronglyAgree: 33 },
  { question: 'Company direction', stronglyDisagree: 10, disagree: 15, neutral: 20, agree: 30, stronglyAgree: 25 },
];

export const getQuestion = (d: DivergingDatum) => d.question;
export const getStronglyDisagree = (d: DivergingDatum) => d.stronglyDisagree;
export const getDisagree = (d: DivergingDatum) => d.disagree;
export const getNeutral = (d: DivergingDatum) => d.neutral;
export const getAgree = (d: DivergingDatum) => d.agree;
export const getStronglyAgree = (d: DivergingDatum) => d.stronglyAgree;

export const categories = ['stronglyDisagree', 'disagree', 'neutral', 'agree', 'stronglyAgree'] as const;
export type Category = typeof categories[number];

export const categoryLabels: Record<Category, string> = {
  stronglyDisagree: 'Strongly Disagree',
  disagree: 'Disagree',
  neutral: 'Neutral',
  agree: 'Agree',
  stronglyAgree: 'Strongly Agree',
};

export const yDomain = divergingData.map(getQuestion);

export function toExportRows(): ExportRow[] {
  return divergingData.map((d) => ({
    Question: d.question,
    'Strongly Disagree': d.stronglyDisagree,
    Disagree: d.disagree,
    Neutral: d.neutral,
    Agree: d.agree,
    'Strongly Agree': d.stronglyAgree,
  }));
}

export function fromExportRows(rows: ExportRow[]): DivergingDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['question']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    question: String(row[labelKey] ?? ''),
    stronglyDisagree: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    disagree: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    neutral: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    agree: Number(row[numCols[3] ?? ''] ?? 0) || 0,
    stronglyAgree: Number(row[numCols[4] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : divergingData;
  return {
    divergingData: data,
    yDomain: data.map(getQuestion),
  };
}
