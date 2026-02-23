import type { ExportRow } from '@core/types';
import { findNumericColumn, findStringColumn } from '@core/data';

export interface BurnupDatum {
  day: string;
  completed: number;
  scope: number;
}

export const getDay = (d: BurnupDatum) => d.day;
export const getCompleted = (d: BurnupDatum) => d.completed;
export const getScope = (d: BurnupDatum) => d.scope;

const burnupData: BurnupDatum[] = [
  { day: 'Day 1',  completed: 0,  scope: 80 },
  { day: 'Day 2',  completed: 6,  scope: 80 },
  { day: 'Day 3',  completed: 14, scope: 80 },
  { day: 'Day 4',  completed: 22, scope: 80 },
  { day: 'Day 5',  completed: 30, scope: 80 },
  { day: 'Day 6',  completed: 35, scope: 88 },
  { day: 'Day 7',  completed: 42, scope: 88 },
  { day: 'Day 8',  completed: 48, scope: 88 },
  { day: 'Day 9',  completed: 56, scope: 88 },
  { day: 'Day 10', completed: 65, scope: 88 },
  { day: 'Day 11', completed: 74, scope: 88 },
  { day: 'Day 12', completed: 83, scope: 88 },
];

export const yMax = Math.max(...burnupData.map(d => Math.max(d.completed, d.scope)));

export function toExportRows(): ExportRow[] {
  return burnupData.map(d => ({
    Day: d.day,
    Completed: d.completed,
    Scope: d.scope,
  }));
}

export function fromExportRows(rows: ExportRow[]): BurnupDatum[] {
  if (!rows.length) return [];
  const dayKey = findStringColumn(rows, ['day', 'Day', 'date', 'sprint_day', 'label']);
  const completedKey = findNumericColumn(rows, ['completed', 'Completed', 'done', 'points_done']);
  const scopeKey = findNumericColumn(rows, ['scope', 'Scope', 'total', 'commitment']);
  if (!completedKey) return [];
  return rows.map((row, i) => ({
    day: dayKey ? String(row[dayKey] ?? '') : `Day ${i + 1}`,
    completed: Number(row[completedKey] ?? 0) || 0,
    scope: scopeKey ? Number(row[scopeKey] ?? 0) || 0 : 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : burnupData;
  if (!data.length) return { data: burnupData, yMax };
  return {
    data,
    yMax: Math.max(...data.map(d => Math.max(d.completed, d.scope))),
  };
}
