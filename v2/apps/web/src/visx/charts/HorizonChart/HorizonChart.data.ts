import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface HorizonDatum {
  date: string;
  value: number;
}

export interface HorizonSeries {
  label: string;
  values: HorizonDatum[];
}

/* ---------- helpers ---------- */
function generateWeeklyDates(count: number): string[] {
  const dates: string[] = [];
  const start = new Date('2025-01-06'); // Monday W1
  for (let i = 0; i < count; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i * 7);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

/** Simple seeded-ish deterministic series generator. */
function makeSeries(
  dates: string[],
  seed: number,
  bias: number,
  volatility: number,
): HorizonDatum[] {
  let v = bias;
  return dates.map((date, i) => {
    // deterministic pseudo-random using sin
    const noise = Math.sin(seed * 1000 + i * 137.5) * volatility;
    const trend = Math.sin((i / dates.length) * Math.PI * 2 + seed) * 30;
    v = v * 0.7 + (bias + trend + noise) * 0.3;
    const clamped = Math.max(-100, Math.min(100, Math.round(v * 10) / 10));
    return { date, value: clamped };
  });
}

const weeks = generateWeeklyDates(52);

export const horizonData: HorizonSeries[] = [
  { label: 'Revenue',  values: makeSeries(weeks, 1.0,  35, 40) },   // mostly positive
  { label: 'Profit',   values: makeSeries(weeks, 2.3,   0, 55) },   // cyclical around 0
  { label: 'Expenses', values: makeSeries(weeks, 3.7, -30, 45) },   // mostly negative
  { label: 'Growth',   values: makeSeries(weeks, 5.1,   5, 80) },   // volatile
];

/* ---------- accessors ---------- */
export const getDate = (d: HorizonDatum) => new Date(d.date);
export const getValue = (d: HorizonDatum) => d.value;

export const dateDomain: [Date, Date] = [
  new Date(weeks[0]),
  new Date(weeks[weeks.length - 1]),
];

export const globalMax = Math.max(
  ...horizonData.flatMap((s) => s.values.map((d) => Math.abs(d.value))),
);

/* ---------- export rows ---------- */
export function toExportRows(): ExportRow[] {
  return weeks.map((date, i) => {
    const row: ExportRow = { Date: date };
    for (const series of horizonData) {
      row[series.label] = series.values[i].value;
    }
    return row;
  });
}

export function fromExportRows(rows: ExportRow[]): HorizonDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['date', 'time', 'period', 'day', 'month', 'year', 'timestamp']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    date: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,
  }));
}

/** Convert flat HorizonDatum[] into a single HorizonSeries so the chart always receives HorizonSeries[]. */
function toSeries(rows: ExportRow[]): HorizonSeries[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['date', 'time', 'period', 'day', 'month', 'year', 'timestamp']);
  if (!labelKey) return [];
  // Each numeric column becomes a separate series
  const allKeys = Object.keys(rows[0]);
  const numericKeys = allKeys.filter((k) => k !== labelKey && rows.some((r) => typeof r[k] === 'number' || (!isNaN(Number(r[k])) && String(r[k]).trim() !== '')));
  if (numericKeys.length === 0) {
    // Fallback: wrap as single series
    const datums = fromExportRows(rows);
    return datums.length > 0 ? [{ label: 'Series', values: datums }] : [];
  }
  return numericKeys.map((key) => ({
    label: key,
    values: rows.map((row) => ({
      date: String(row[labelKey] ?? ''),
      value: Number(row[key] ?? 0) || 0,
    })),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data: HorizonSeries[] = extRows ? toSeries(extRows) : horizonData;
  return {
    horizonData: data,
    globalMax: Math.max(
      ...data.flatMap((s) => s.values.map((d) => Math.abs(d.value))),
    ),
  };
}
