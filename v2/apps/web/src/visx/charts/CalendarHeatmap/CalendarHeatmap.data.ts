import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface CalendarDatum {
  date: string;   // YYYY-MM-DD
  value: number;  // 0-12 activity count
}

/**
 * Seeded pseudo-random number generator for deterministic data.
 * Simple mulberry32 algorithm.
 */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateCalendarData(): CalendarDatum[] {
  const rand = mulberry32(42);
  const data: CalendarDatum[] = [];
  const start = new Date(2024, 0, 1);
  const end = new Date(2024, 11, 31);

  // Vacation periods (low/zero activity)
  const vacations = [
    { start: new Date(2024, 7, 5), end: new Date(2024, 7, 18) },   // Aug vacation
    { start: new Date(2024, 11, 23), end: new Date(2024, 11, 31) }, // Holiday break
  ];

  // Peak sprint weeks (high activity)
  const sprintWeeks = [
    { start: new Date(2024, 2, 11), end: new Date(2024, 2, 22) },  // Mar sprint
    { start: new Date(2024, 5, 3), end: new Date(2024, 5, 14) },   // Jun sprint
    { start: new Date(2024, 9, 7), end: new Date(2024, 9, 18) },   // Oct sprint
  ];

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().slice(0, 10);
    const dayOfWeek = d.getDay(); // 0=Sun, 6=Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Check vacation
    const onVacation = vacations.some(
      (v) => d >= v.start && d <= v.end,
    );

    // Check sprint
    const onSprint = sprintWeeks.some(
      (s) => d >= s.start && d <= s.end,
    );

    let value: number;

    if (onVacation) {
      // Occasional single commit during vacation
      value = rand() < 0.15 ? 1 : 0;
    } else if (isWeekend) {
      // Weekends: lighter activity
      value = rand() < 0.35 ? Math.floor(rand() * 4) : 0;
    } else if (onSprint) {
      // Sprint weeks: high activity
      value = Math.floor(rand() * 5) + 8; // 8-12
    } else {
      // Normal weekday
      value = Math.floor(rand() * 8) + 1; // 1-8
    }

    data.push({ date: dateStr, value });
  }

  return data;
}

export const calendarData: CalendarDatum[] = generateCalendarData();

export const getDate = (d: CalendarDatum) => d.date;
export const getValue = (d: CalendarDatum) => d.value;
export const maxValue = Math.max(...calendarData.map(getValue));

export function toExportRows(): ExportRow[] {
  return calendarData.map((d) => ({
    Date: d.date,
    Value: d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): CalendarDatum[] {
  if (!rows.length) return [];
  const dateCol = findStringColumn(rows, ['date', 'day', 'time', 'timestamp']);
  const valCol = findNumericColumn(rows, ['value', 'count', 'contributions', 'activity', 'amount']);
  return rows.map(row => ({
    date: dateCol ? String(row[dateCol] ?? '') : '',
    value: valCol ? Number(row[valCol] ?? 0) : 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : calendarData;
  return {
    calendarData: data,
    maxValue: Math.max(...data.map(getValue)),
  };
}
