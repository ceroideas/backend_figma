import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface RollingReturnDatum {
  date: Date;
  label: string;
  rolling1yr: number;
  rolling3yr: number;
  rolling5yr: number;
}

/* ── Generate ~60 monthly observations ─────────────────────────────── */

function monthDate(year: number, month: number): Date {
  return new Date(year, month, 1);
}

function monthLabel(year: number, month: number): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[month]}'${String(year).slice(2)}`;
}

// Simulated rolling annualized returns (% values)
const raw1yr = [
  12.3, 14.1, 11.8, 9.5, 7.2, 5.8, 3.1, -1.2, -4.5, -7.8, -10.2, -12.5,
  -14.1, -11.3, -8.6, -5.2, -2.1, 1.5, 4.8, 8.2, 11.5, 14.8, 17.2, 19.5,
  21.1, 18.3, 15.6, 12.2, 9.1, 6.5, 3.8, 1.2, -1.5, -3.8, -6.2, -8.5,
  -5.1, -2.3, 0.6, 3.2, 6.1, 9.5, 12.8, 16.2, 19.5, 22.1, 18.3, 14.6,
  11.2, 8.1, 5.5, 2.8, 0.2, -2.5, -4.8, -7.2, -3.1, 1.5, 5.8, 9.2,
];

const raw3yr = [
  8.5, 8.2, 7.8, 7.1, 6.3, 5.5, 4.6, 3.2, 1.8, 0.5, -0.8, -2.1,
  -3.2, -2.8, -2.1, -1.2, -0.1, 1.2, 2.5, 3.8, 5.2, 6.5, 7.8, 9.1,
  10.2, 9.8, 9.1, 8.2, 7.1, 6.2, 5.1, 4.2, 3.1, 2.1, 1.2, 0.1,
  0.8, 1.5, 2.5, 3.5, 4.8, 6.1, 7.5, 8.8, 10.2, 11.5, 10.8, 9.8,
  8.5, 7.2, 6.1, 5.2, 4.1, 3.2, 2.1, 1.2, 1.8, 2.8, 4.1, 5.5,
];

const raw5yr = [
  7.2, 7.1, 6.8, 6.5, 6.1, 5.8, 5.4, 5.0, 4.5, 4.1, 3.6, 3.2,
  2.8, 2.5, 2.3, 2.2, 2.3, 2.5, 2.8, 3.2, 3.8, 4.5, 5.2, 5.8,
  6.5, 6.8, 7.0, 7.1, 7.0, 6.8, 6.5, 6.1, 5.8, 5.5, 5.1, 4.8,
  4.5, 4.3, 4.2, 4.3, 4.5, 4.8, 5.2, 5.8, 6.5, 7.2, 7.5, 7.6,
  7.5, 7.2, 6.8, 6.5, 6.1, 5.8, 5.5, 5.2, 5.0, 5.1, 5.5, 5.8,
];

export const rollingData: RollingReturnDatum[] = raw1yr.map((_, i) => {
  const year = 2020 + Math.floor(i / 12);
  const month = i % 12;
  return {
    date: monthDate(year, month),
    label: monthLabel(year, month),
    rolling1yr: raw1yr[i],
    rolling3yr: raw3yr[i],
    rolling5yr: raw5yr[i],
  };
});

/* ── Domain helpers ────────────────────────────────────────────────── */

const allValues = [...raw1yr, ...raw3yr, ...raw5yr];
const minVal = Math.min(...allValues);
const maxVal = Math.max(...allValues);
const pad = (maxVal - minVal) * 0.1;

export const xDomain: [Date, Date] = [
  rollingData[0].date,
  rollingData[rollingData.length - 1].date,
];

export const yDomain: [number, number] = [
  Math.floor(minVal - pad),
  Math.ceil(maxVal + pad),
];

/** Min/max band for the primary (1yr) rolling window */
export const bandData = rollingData.map((d) => ({
  date: d.date,
  min: Math.min(d.rolling1yr, d.rolling3yr, d.rolling5yr),
  max: Math.max(d.rolling1yr, d.rolling3yr, d.rolling5yr),
}));

/* ── Accessors ─────────────────────────────────────────────────────── */

export const getDate = (d: RollingReturnDatum) => d.date;
export const get1yr = (d: RollingReturnDatum) => d.rolling1yr;
export const get3yr = (d: RollingReturnDatum) => d.rolling3yr;
export const get5yr = (d: RollingReturnDatum) => d.rolling5yr;

/* ── Export ─────────────────────────────────────────────────────────── */

export function toExportRows(): ExportRow[] {
  return rollingData.map((d) => ({
    Date: d.label,
    'Rolling 1yr (%)': d.rolling1yr,
    'Rolling 3yr (%)': d.rolling3yr,
    'Rolling 5yr (%)': d.rolling5yr,
  }));
}

export function fromExportRows(rows: ExportRow[]): RollingReturnDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['label', 'name', 'category', 'item', 'title']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    date: new Date(),
    label: String(row[labelKey] ?? ''),
    rolling1yr: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    rolling3yr: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    rolling5yr: Number(row[numCols[2] ?? ''] ?? 0) || 0,
  } as RollingReturnDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : rollingData;
  return {
    rollingData: data,
    xDomain: [
  data[0].date,
  data[data.length - 1].date,
],
    bandData: data.map((d) => ({
  date: d.date,
  min: Math.min(d.rolling1yr, d.rolling3yr, d.rolling5yr),
  max: Math.max(d.rolling1yr, d.rolling3yr, d.rolling5yr),
})),
  };
}
