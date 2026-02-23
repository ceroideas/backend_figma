import type { ExportRow } from '@core/types';
import { findStringColumn, findColumn, numericColumns } from '@core/data';
import { padDomain } from '@core/utils/domainPad';

export interface ImpactEffortDatum {
  name: string;
  impact: number;    // 0-10
  effort: number;    // 0-10
  budget: number;    // thousands
}

export const impactEffortData: ImpactEffortDatum[] = [
  { name: 'Automate Onboarding', impact: 8, effort: 3, budget: 50 },
  { name: 'Redesign Homepage', impact: 7, effort: 2, budget: 30 },
  { name: 'AI Chatbot', impact: 9, effort: 8, budget: 200 },
  { name: 'Mobile App v2', impact: 8, effort: 9, budget: 350 },
  { name: 'API Rate Limiting', impact: 3, effort: 2, budget: 15 },
  { name: 'Dark Mode', impact: 4, effort: 3, budget: 25 },
  { name: 'Legacy Migration', impact: 3, effort: 9, budget: 400 },
  { name: 'Compliance Audit', impact: 2, effort: 7, budget: 120 },
  { name: 'Search Upgrade', impact: 7, effort: 4, budget: 80 },
  { name: 'Dashboard Analytics', impact: 6, effort: 6, budget: 150 },
];

export type QuadrantLabel = 'Quick Wins' | 'Major Projects' | 'Fill-Ins' | 'Avoid';

/** Determine quadrant based on impact/effort midpoint (5) */
export function getQuadrant(impact: number, effort: number): QuadrantLabel {
  if (impact >= 5 && effort < 5) return 'Quick Wins';
  if (impact >= 5 && effort >= 5) return 'Major Projects';
  if (impact < 5 && effort < 5) return 'Fill-Ins';
  return 'Avoid';
}

export const getName = (d: ImpactEffortDatum) => d.name;
export const getImpact = (d: ImpactEffortDatum) => d.impact;
export const getEffort = (d: ImpactEffortDatum) => d.effort;
export const getBudget = (d: ImpactEffortDatum) => d.budget;

export const budgetDomain: [number, number] = padDomain(10, 420, 0.05);

export function toExportRows(): ExportRow[] {
  return impactEffortData.map((d) => ({
    Initiative: d.name,
    Impact: d.impact,
    Effort: d.effort,
    'Budget ($K)': d.budget,
    Quadrant: getQuadrant(d.impact, d.effort),
  }));
}

export function fromExportRows(rows: ExportRow[]): ImpactEffortDatum[] {
  if (!rows.length) return [];
  const strCol = findStringColumn(rows, ['initiative', 'name', 'project', 'label']);
  const impactCol = findColumn(rows, ['impact', 'value', 'score'], (v) => typeof v === 'number');
  const numCols = numericColumns(rows);
  const effortCol = findColumn(rows, ['effort', 'cost', 'difficulty'], (v) => typeof v === 'number');
  const budgetCol = findColumn(rows, ['budget', 'spend', 'investment'], (v) => typeof v === 'number');
  // Fallback: first three numeric columns
  const n1 = impactCol ?? numCols[0] ?? '';
  const n2 = effortCol ?? numCols.find(c => c !== n1) ?? numCols[1] ?? '';
  const n3 = budgetCol ?? numCols.find(c => c !== n1 && c !== n2) ?? numCols[2] ?? '';
  return rows.map(row => ({
    name: strCol ? String(row[strCol] ?? '') : '',
    impact: Number(row[n1] ?? 0),
    effort: Number(row[n2] ?? 0),
    budget: Number(row[n3] ?? 0),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : impactEffortData;
  const budgets = data.map(getBudget);
  const minB = Math.min(...budgets);
  const maxB = Math.max(...budgets);
  return {
    impactEffortData: data,
    budgetDomain: padDomain(minB, maxB, 0.05),
  };
}
