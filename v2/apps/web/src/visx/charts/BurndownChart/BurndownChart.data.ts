import type { ExportRow } from '@core/types';
import { findNumericColumn, findStringColumn } from '@core/data';

export interface BurndownDatum {
  day: string;
  remaining: number;
  ideal: number;
}

export const getDay = (d: BurndownDatum) => d.day;
export const getRemaining = (d: BurndownDatum) => d.remaining;
export const getIdeal = (d: BurndownDatum) => d.ideal;

const burndownData: BurndownDatum[] = [
  { day: 'Day 1',  remaining: 80, ideal: 80 },
  { day: 'Day 2',  remaining: 74, ideal: 72 },
  { day: 'Day 3',  remaining: 65, ideal: 64 },
  { day: 'Day 4',  remaining: 58, ideal: 56 },
  { day: 'Day 5',  remaining: 50, ideal: 48 },
  { day: 'Day 6',  remaining: 42, ideal: 40 },
  { day: 'Day 7',  remaining: 38, ideal: 32 },
  { day: 'Day 8',  remaining: 37, ideal: 24 },
  { day: 'Day 9',  remaining: 30, ideal: 16 },
  { day: 'Day 10', remaining: 18, ideal: 8 },
  { day: 'Day 11', remaining: 5,  ideal: 0 },
];

export const yMax = Math.max(...burndownData.map(d => Math.max(d.remaining, d.ideal)));

export function toExportRows(): ExportRow[] {
  return burndownData.map(d => ({
    Day: d.day,
    Remaining: d.remaining,
    Ideal: d.ideal,
  }));
}

export function fromExportRows(rows: ExportRow[]): BurndownDatum[] {
  if (!rows.length) return [];
  const dayKey = findStringColumn(rows, ['day', 'Day', 'date', 'sprint_day', 'label']);
  const remainingKey = findNumericColumn(rows, ['remaining', 'Remaining', 'actual', 'points_remaining']);
  const idealKey = findNumericColumn(rows, ['ideal', 'Ideal', 'planned', 'target']);
  if (!remainingKey) return [];
  return rows.map((row, i) => ({
    day: dayKey ? String(row[dayKey] ?? '') : `Day ${i + 1}`,
    remaining: Number(row[remainingKey] ?? 0) || 0,
    ideal: idealKey ? Number(row[idealKey] ?? 0) || 0 : 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : burndownData;
  if (!data.length) return { data: burndownData, yMax };
  return {
    data,
    yMax: Math.max(...data.map(d => Math.max(d.remaining, d.ideal))),
  };
}
