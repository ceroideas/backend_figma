import type { ExportRow } from '@core/types';
import { findNumericColumn, findStringColumn } from '@core/data';

export interface RetentionDatum {
  period: number;
  retained: number;
  cohort: string;
}

export const getPeriod = (d: RetentionDatum) => d.period;
export const getRetained = (d: RetentionDatum) => d.retained;
export const getCohort = (d: RetentionDatum) => d.cohort;

const retentionData: RetentionDatum[] = [
  // Jan cohort
  { period: 0, retained: 100, cohort: 'Jan 2024' },
  { period: 1, retained: 68, cohort: 'Jan 2024' },
  { period: 2, retained: 52, cohort: 'Jan 2024' },
  { period: 3, retained: 42, cohort: 'Jan 2024' },
  { period: 4, retained: 35, cohort: 'Jan 2024' },
  { period: 5, retained: 30, cohort: 'Jan 2024' },
  { period: 6, retained: 26, cohort: 'Jan 2024' },
  { period: 7, retained: 23, cohort: 'Jan 2024' },
  { period: 8, retained: 21, cohort: 'Jan 2024' },
  { period: 9, retained: 19, cohort: 'Jan 2024' },
  { period: 10, retained: 18, cohort: 'Jan 2024' },
  { period: 11, retained: 17, cohort: 'Jan 2024' },
  // Feb cohort (slightly better)
  { period: 0, retained: 100, cohort: 'Feb 2024' },
  { period: 1, retained: 72, cohort: 'Feb 2024' },
  { period: 2, retained: 56, cohort: 'Feb 2024' },
  { period: 3, retained: 46, cohort: 'Feb 2024' },
  { period: 4, retained: 39, cohort: 'Feb 2024' },
  { period: 5, retained: 34, cohort: 'Feb 2024' },
  { period: 6, retained: 30, cohort: 'Feb 2024' },
  { period: 7, retained: 27, cohort: 'Feb 2024' },
  { period: 8, retained: 25, cohort: 'Feb 2024' },
  { period: 9, retained: 23, cohort: 'Feb 2024' },
  { period: 10, retained: 22, cohort: 'Feb 2024' },
  { period: 11, retained: 21, cohort: 'Feb 2024' },
  // Mar cohort (improved)
  { period: 0, retained: 100, cohort: 'Mar 2024' },
  { period: 1, retained: 75, cohort: 'Mar 2024' },
  { period: 2, retained: 60, cohort: 'Mar 2024' },
  { period: 3, retained: 50, cohort: 'Mar 2024' },
  { period: 4, retained: 44, cohort: 'Mar 2024' },
  { period: 5, retained: 39, cohort: 'Mar 2024' },
  { period: 6, retained: 35, cohort: 'Mar 2024' },
  { period: 7, retained: 32, cohort: 'Mar 2024' },
  { period: 8, retained: 30, cohort: 'Mar 2024' },
  { period: 9, retained: 28, cohort: 'Mar 2024' },
  { period: 10, retained: 27, cohort: 'Mar 2024' },
  { period: 11, retained: 26, cohort: 'Mar 2024' },
  // Apr cohort (best)
  { period: 0, retained: 100, cohort: 'Apr 2024' },
  { period: 1, retained: 78, cohort: 'Apr 2024' },
  { period: 2, retained: 65, cohort: 'Apr 2024' },
  { period: 3, retained: 56, cohort: 'Apr 2024' },
  { period: 4, retained: 50, cohort: 'Apr 2024' },
  { period: 5, retained: 45, cohort: 'Apr 2024' },
  { period: 6, retained: 41, cohort: 'Apr 2024' },
  { period: 7, retained: 38, cohort: 'Apr 2024' },
  { period: 8, retained: 36, cohort: 'Apr 2024' },
  { period: 9, retained: 34, cohort: 'Apr 2024' },
  { period: 10, retained: 33, cohort: 'Apr 2024' },
  { period: 11, retained: 32, cohort: 'Apr 2024' },
];

export const cohortKeys = ['Jan 2024', 'Feb 2024', 'Mar 2024', 'Apr 2024'];
export const maxPeriod = 11;

export function toExportRows(): ExportRow[] {
  return retentionData.map(d => ({
    Period: d.period,
    'Retained %': d.retained,
    Cohort: d.cohort,
  }));
}

export function fromExportRows(rows: ExportRow[]): RetentionDatum[] {
  if (!rows.length) return [];
  const periodKey = findNumericColumn(rows, ['period', 'Period', 'week', 'month', 'day']);
  const retainedKey = findNumericColumn(rows, ['retained', 'Retained %', 'retention', 'pct']);
  const cohortKey = findStringColumn(rows, ['cohort', 'Cohort', 'group', 'segment']);
  if (!periodKey || !retainedKey) return [];
  return rows.map((row, i) => ({
    period: Number(row[periodKey] ?? 0) || 0,
    retained: Number(row[retainedKey] ?? 0) || 0,
    cohort: cohortKey ? String(row[cohortKey] ?? '') : `Cohort ${i + 1}`,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : retentionData;
  if (!data.length) return { data: retentionData, cohorts: cohortKeys, maxPeriod };
  const cohorts = [...new Set(data.map(d => d.cohort))];
  const mp = Math.max(...data.map(d => d.period));
  return { data, cohorts, maxPeriod: mp };
}
