import type { ExportRow } from '@core/types';
import { padDomain } from '@core/utils/domainPad';
import { findStringColumn, numericColumns, findDateColumn, parseDate, generateDates } from '@core/data';

/* ── Datum ──────────────────────────────────────────────────────── */

export interface RevenueGrowthDatum {
  date: Date;
  value: number;
  series: string;
}

export interface TrendLine {
  series: string;
  label: string;
  growthLabel: string;
  startDate: Date;
  endDate: Date;
  startValue: number;
  growthPerYear: number;
}

export interface ConfidenceBand {
  series: string;
  data: { date: Date; upper: number; lower: number }[];
}

export type SeriesKey = 'OpenAI' | 'Anthropic';
export const seriesKeys: SeriesKey[] = ['OpenAI', 'Anthropic'];

/* ── Static data (annualized revenue estimates, USD billions) ─── */

const openaiPoints: { date: string; value: number }[] = [
  { date: '2023-10', value: 1.3 },
  { date: '2024-02', value: 2.0 },
  { date: '2024-06', value: 3.4 },
  { date: '2024-10', value: 4.0 },
  { date: '2025-02', value: 5.5 },
  { date: '2025-04', value: 7.0 },
  { date: '2025-08', value: 10.0 },
  { date: '2025-10', value: 13.0 },
  { date: '2026-02', value: 16.0 },
  { date: '2026-06', value: 21.0 },
  { date: '2026-10', value: 28.0 },
];

const anthropicPoints: { date: string; value: number }[] = [
  { date: '2024-01', value: 0.6 },
  { date: '2024-06', value: 1.0 },
  { date: '2024-10', value: 1.5 },
  { date: '2025-02', value: 3.5 },
  { date: '2025-06', value: 6.0 },
  { date: '2025-10', value: 8.0 },
  { date: '2026-02', value: 10.0 },
  { date: '2026-06', value: 14.0 },
  { date: '2026-10', value: 30.0 },
];

export const revenueGrowthData: RevenueGrowthDatum[] = [
  ...openaiPoints.map((d) => ({
    date: new Date(d.date + '-15'),
    value: d.value * 1e9,
    series: 'OpenAI' as const,
  })),
  ...anthropicPoints.map((d) => ({
    date: new Date(d.date + '-15'),
    value: d.value * 1e9,
    series: 'Anthropic' as const,
  })),
];

export const seriesData: Record<SeriesKey, RevenueGrowthDatum[]> = {
  OpenAI: revenueGrowthData.filter((d) => d.series === 'OpenAI'),
  Anthropic: revenueGrowthData.filter((d) => d.series === 'Anthropic'),
};

/* ── Accessors ──────────────────────────────────────────────────── */

export const getDate = (d: RevenueGrowthDatum) => d.date;
export const getValue = (d: RevenueGrowthDatum) => d.value;
export const getSeries = (d: RevenueGrowthDatum) => d.series;

/* ── Trend lines (exponential fit, in log space) ───────────────── */

function expTrendAt(trend: TrendLine, date: Date): number {
  const yearsElapsed = (date.getTime() - trend.startDate.getTime()) / (365.25 * 24 * 3600 * 1000);
  return trend.startValue * Math.pow(trend.growthPerYear, yearsElapsed);
}

export const trendLines: TrendLine[] = [
  {
    series: 'OpenAI',
    label: 'OpenAI trend',
    growthLabel: '3.4x/year',
    startDate: new Date('2023-10-15'),
    endDate: new Date('2027-06-15'),
    startValue: 1.3e9,
    growthPerYear: 3.4,
  },
  {
    series: 'Anthropic',
    label: 'Anthropic trend',
    growthLabel: '10x/year',
    startDate: new Date('2024-01-15'),
    endDate: new Date('2027-06-15'),
    startValue: 0.6e9,
    growthPerYear: 10,
  },
];

/* ── Confidence bands ──────────────────────────────────────────── */

function buildBand(trend: TrendLine, spreadFactor: number): ConfidenceBand {
  const steps = 40;
  const range = trend.endDate.getTime() - trend.startDate.getTime();
  const data: { date: Date; upper: number; lower: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = trend.startDate.getTime() + (range * i) / steps;
    const date = new Date(t);
    const center = expTrendAt(trend, date);
    const yearsElapsed = (t - trend.startDate.getTime()) / (365.25 * 24 * 3600 * 1000);
    // Spread widens over time
    const spread = 1 + spreadFactor * yearsElapsed;
    data.push({ date, upper: center * spread, lower: center / spread });
  }
  return { series: trend.series, data };
}

export const confidenceBands: ConfidenceBand[] = trendLines.map((t) => buildBand(t, 0.18));

/* ── Domains ────────────────────────────────────────────────────── */

const allDates = revenueGrowthData.map(getDate);
export const xDomain: [Date, Date] = [new Date('2023-07-01'), new Date('2027-07-01')];
export const yDomain: [number, number] = [0.5e9, 1e12]; // $0.5B – $1T for log scale

/* ── Export / Import ────────────────────────────────────────────── */

export function toExportRows(): ExportRow[] {
  return revenueGrowthData.map((d) => ({
    Date: d.date.toISOString().slice(0, 7),
    Company: d.series,
    'Annualized Revenue (USD)': d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): RevenueGrowthDatum[] {
  if (!rows.length) return [];
  const dateCol = findDateColumn(rows);
  const strCol = findStringColumn(rows);
  const numCols = numericColumns(rows);
  if (numCols.length === 0) return [];

  // Two layouts: pivoted (one row per date, multiple numeric cols = series)
  // or long-form (date + series name col + value col)
  if (strCol && numCols.length >= 1) {
    // Long-form
    return rows.map((row) => {
      const rawDate = dateCol ? String(row[dateCol] ?? '') : (strCol ? String(row[strCol] ?? '') : '');
      return {
        date: parseDate(rawDate) ?? new Date(NaN),
        value: Number(row[numCols[0]] ?? 0),
        series: strCol ? String(row[strCol] ?? '') : 'Series 1',
      };
    }).filter((d) => !isNaN(d.date.getTime()));
  }

  // Pivoted — each numeric column is a series
  const timeKey = dateCol || findStringColumn(rows);
  return rows.flatMap((row, i) => {
    const rawDate = timeKey ? String(row[timeKey] ?? '') : '';
    const date = parseDate(rawDate) ?? generateDates(rows.length)[i];
    return numCols.map((col) => ({
      date,
      value: Number(row[col] ?? 0),
      series: col,
    }));
  }).filter((d) => !isNaN(d.date.getTime()));
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const parsed = fromExportRows(extRows);
    if (!parsed.length) return { revenueGrowthData, seriesData, seriesKeys, xDomain, yDomain, trendLines, confidenceBands };
    const keys = [...new Set(parsed.map((d) => d.series))] as SeriesKey[];
    const grouped: Record<string, RevenueGrowthDatum[]> = {};
    for (const k of keys) grouped[k] = parsed.filter((d) => d.series === k);
    const allDates = parsed.map(getDate);
    const allValues = parsed.map(getValue).filter((v) => v > 0);
    return {
      revenueGrowthData: parsed,
      seriesData: grouped as Record<SeriesKey, RevenueGrowthDatum[]>,
      seriesKeys: keys,
      xDomain: allDates.length >= 2
        ? [new Date(Math.min(...allDates.map((d) => d.getTime())) - 90 * 86400e3),
           new Date(Math.max(...allDates.map((d) => d.getTime())) + 90 * 86400e3)] as [Date, Date]
        : xDomain,
      yDomain: allValues.length >= 2
        ? padDomain(Math.min(...allValues) * 0.5, Math.max(...allValues) * 2, 0) as [number, number]
        : yDomain,
      trendLines: [] as TrendLine[], // No trend lines for external data
      confidenceBands: [] as ConfidenceBand[],
    };
  }
  return { revenueGrowthData, seriesData, seriesKeys, xDomain, yDomain, trendLines, confidenceBands };
}
