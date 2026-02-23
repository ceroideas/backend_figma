import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface VolConeDatum {
  period: string;
  periodIndex: number;
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
  current: number;
}

/**
 * Volatility cone data: percentiles of realized annualized volatility
 * across different holding periods, based on S&P 500-like returns.
 */
export const volConeData: VolConeDatum[] = [
  { period: '1d',  periodIndex: 0, p10: 6.2,  p25: 9.8,  p50: 14.5, p75: 20.1, p90: 28.3, current: 16.2 },
  { period: '1w',  periodIndex: 1, p10: 7.1,  p25: 10.5, p50: 15.2, p75: 21.0, p90: 29.1, current: 17.5 },
  { period: '1m',  periodIndex: 2, p10: 7.8,  p25: 11.2, p50: 15.8, p75: 21.5, p90: 29.8, current: 18.1 },
  { period: '3m',  periodIndex: 3, p10: 8.5,  p25: 12.0, p50: 16.5, p75: 22.0, p90: 30.2, current: 15.8 },
  { period: '6m',  periodIndex: 4, p10: 9.2,  p25: 12.8, p50: 17.2, p75: 22.5, p90: 30.8, current: 14.5 },
  { period: '1y',  periodIndex: 5, p10: 10.1, p25: 13.5, p50: 18.0, p75: 23.2, p90: 31.5, current: 13.2 },
];

/* ── Domain helpers ────────────────────────────────────────────────── */

const allValues = volConeData.flatMap((d) => [d.p10, d.p25, d.p50, d.p75, d.p90, d.current]);
const minVal = Math.min(...allValues);
const maxVal = Math.max(...allValues);
const pad = (maxVal - minVal) * 0.1;

export const yDomain: [number, number] = [
  Math.max(0, Math.floor(minVal - pad)),
  Math.ceil(maxVal + pad),
];

/* ── Accessors ─────────────────────────────────────────────────────── */

export const getPeriod = (d: VolConeDatum) => d.period;
export const getPeriodIndex = (d: VolConeDatum) => d.periodIndex;
export const getP10 = (d: VolConeDatum) => d.p10;
export const getP25 = (d: VolConeDatum) => d.p25;
export const getP50 = (d: VolConeDatum) => d.p50;
export const getP75 = (d: VolConeDatum) => d.p75;
export const getP90 = (d: VolConeDatum) => d.p90;
export const getCurrent = (d: VolConeDatum) => d.current;

/* ── Export ─────────────────────────────────────────────────────────── */

export function toExportRows(): ExportRow[] {
  return volConeData.map((d) => ({
    'Holding Period': d.period,
    'P10 (%)': d.p10,
    'P25 (%)': d.p25,
    'P50 (%)': d.p50,
    'P75 (%)': d.p75,
    'P90 (%)': d.p90,
    'Current (%)': d.current,
  }));
}

export function fromExportRows(rows: ExportRow[]): VolConeDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['period', 'holding period']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    period: String(row[labelKey] ?? ''),
    periodIndex: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    p10: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    p25: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    p50: Number(row[numCols[3] ?? ''] ?? 0) || 0,
    p75: Number(row[numCols[4] ?? ''] ?? 0) || 0,
    p90: Number(row[numCols[5] ?? ''] ?? 0) || 0,
    current: Number(row[numCols[6] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : volConeData;
  const allValues = data.flatMap((d) => [d.p10, d.p25, d.p50, d.p75, d.p90, d.current]);
  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);
  const pad = (maxVal - minVal) * 0.1;
  return {
    volConeData: data,
    yDomain: [
  Math.max(0, Math.floor(minVal - pad)),
  Math.ceil(maxVal + pad),
],
  };
}
