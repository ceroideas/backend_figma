import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';
import { padDomain } from '@core/utils/domainPad';

export interface KaplanMeierDatum {
  time: number;
  probability: number;
  censored: boolean;
  group: string;
}

/** @alias KaplanMeierDatum */
export type SurvivalPoint = KaplanMeierDatum;

/**
 * Kaplan-Meier survival data for two groups: Treatment vs Control.
 * Each group has ~15 time points with step-function probabilities.
 * Censored observations are marked (patient left study or still alive).
 */
export const survivalData: SurvivalPoint[] = [
  // Treatment group — better survival
  { time: 0,  probability: 1.00, censored: false, group: 'Treatment' },
  { time: 2,  probability: 0.96, censored: false, group: 'Treatment' },
  { time: 4,  probability: 0.93, censored: false, group: 'Treatment' },
  { time: 5,  probability: 0.93, censored: true,  group: 'Treatment' },
  { time: 7,  probability: 0.88, censored: false, group: 'Treatment' },
  { time: 9,  probability: 0.84, censored: false, group: 'Treatment' },
  { time: 10, probability: 0.84, censored: true,  group: 'Treatment' },
  { time: 12, probability: 0.79, censored: false, group: 'Treatment' },
  { time: 15, probability: 0.75, censored: false, group: 'Treatment' },
  { time: 18, probability: 0.72, censored: false, group: 'Treatment' },
  { time: 20, probability: 0.72, censored: true,  group: 'Treatment' },
  { time: 22, probability: 0.68, censored: false, group: 'Treatment' },
  { time: 25, probability: 0.65, censored: false, group: 'Treatment' },
  { time: 28, probability: 0.62, censored: false, group: 'Treatment' },
  { time: 30, probability: 0.62, censored: true,  group: 'Treatment' },

  // Control group — worse survival
  { time: 0,  probability: 1.00, censored: false, group: 'Control' },
  { time: 1,  probability: 0.94, censored: false, group: 'Control' },
  { time: 3,  probability: 0.88, censored: false, group: 'Control' },
  { time: 4,  probability: 0.88, censored: true,  group: 'Control' },
  { time: 6,  probability: 0.80, censored: false, group: 'Control' },
  { time: 8,  probability: 0.73, censored: false, group: 'Control' },
  { time: 10, probability: 0.66, censored: false, group: 'Control' },
  { time: 11, probability: 0.66, censored: true,  group: 'Control' },
  { time: 13, probability: 0.58, censored: false, group: 'Control' },
  { time: 16, probability: 0.51, censored: false, group: 'Control' },
  { time: 19, probability: 0.44, censored: false, group: 'Control' },
  { time: 21, probability: 0.38, censored: false, group: 'Control' },
  { time: 24, probability: 0.32, censored: false, group: 'Control' },
  { time: 27, probability: 0.27, censored: false, group: 'Control' },
  { time: 30, probability: 0.27, censored: true,  group: 'Control' },
];

export const groups = ['Treatment', 'Control'] as const;

export const getTime = (d: SurvivalPoint) => d.time;
export const getProbability = (d: SurvivalPoint) => d.probability;
export const getGroup = (d: SurvivalPoint) => d.group;
export const isCensored = (d: SurvivalPoint) => d.censored;

export function getGroupData(group: string): SurvivalPoint[] {
  return survivalData.filter((d) => d.group === group);
}

/**
 * Build SVG step-path d-string for a Kaplan-Meier curve.
 * The step function holds the probability constant until the next event.
 */
export function buildStepPath(
  points: SurvivalPoint[],
  xScale: (t: number) => number,
  yScale: (p: number) => number,
): string {
  if (points.length === 0) return '';
  let d = `M${xScale(points[0].time)},${yScale(points[0].probability)}`;
  for (let i = 1; i < points.length; i++) {
    // Horizontal step to new time at same probability
    d += ` H${xScale(points[i].time)}`;
    // Vertical drop to new probability
    d += ` V${yScale(points[i].probability)}`;
  }
  return d;
}

export function toExportRows(): ExportRow[] {
  return survivalData.map((d) => ({
    Group: d.group,
    'Time (months)': d.time,
    'Survival Probability': d.probability,
    Censored: d.censored ? 'Yes' : 'No',
  }));
}

export function fromExportRows(rows: ExportRow[]): SurvivalPoint[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    group: strCol ? String(row[strCol] ?? '') : '',
    time: Number(row[numCols[0]] ?? 0),
    probability: Number(row[numCols[1]] ?? 0),
    censored: false,
  } as SurvivalPoint));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : survivalData;
  const uniqueGroups = Array.from(new Set(data.map(getGroup)));
  const maxTime = Math.max(...data.map(getTime));
  return {
    survivalData: data,
    groups: uniqueGroups,
    timelineDomain: padDomain(0, maxTime, 0.1),
  };
}
