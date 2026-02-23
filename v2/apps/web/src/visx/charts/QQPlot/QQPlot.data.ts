import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface QQDatum {
  theoretical: number;
  sample: number;
}

/** 30 sample values (approximately normal with slight right skew) */
const rawValues: number[] = [
  -2.1, -1.6, -1.3, -1.1, -0.9, -0.8, -0.65, -0.5, -0.38, -0.28,
  -0.18, -0.08, 0.0, 0.08, 0.18, 0.28, 0.4, 0.52, 0.65, 0.78,
  0.9, 1.05, 1.2, 1.4, 1.6, 1.85, 2.1, 2.5, 2.9, 3.4,
];

/** Inverse normal CDF approximation (rational approximation) */
function qnorm(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p === 0.5) return 0;

  const a = [
    -3.969683028665376e1, 2.209460984245205e2,
    -2.759285104469687e2, 1.383577518672690e2,
    -3.066479806614716e1, 2.506628277459239e0,
  ];
  const b = [
    -5.447609879822406e1, 1.615858368580409e2,
    -1.556989798598866e2, 6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1,
    -2.400758277161838e0, -2.549732539343734e0,
    4.374664141464968e0, 2.938163982698783e0,
  ];
  const d = [
    7.784695709041462e-3, 3.224671290700398e-1,
    2.445134137142996e0, 3.754408661907416e0,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  let q: number;
  let r: number;

  if (p < pLow) {
    q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  } else if (p <= pHigh) {
    q = p - 0.5;
    r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  } else {
    q = Math.sqrt(-2 * Math.log(1 - p));
    return (
      -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
}

/** Compute QQ data: pair sample quantiles with theoretical normal quantiles */
function computeQQ(values: number[]): QQDatum[] {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;

  return sorted.map((sample, i) => {
    const p = (i + 0.5) / n;
    const theoretical = qnorm(p);
    return { theoretical, sample };
  });
}

export const qqData: QQDatum[] = computeQQ(rawValues);

export const getTheoretical = (d: QQDatum) => d.theoretical;
export const getSample = (d: QQDatum) => d.sample;

const allTheo = qqData.map(getTheoretical);
const allSample = qqData.map(getSample);
const absMax = Math.max(
  Math.abs(Math.min(...allTheo, ...allSample)),
  Math.abs(Math.max(...allTheo, ...allSample)),
);

export const axisDomain: [number, number] = [-(absMax + 0.5), absMax + 0.5];

export function toExportRows(): ExportRow[] {
  return qqData.map((d) => ({
    'Theoretical Quantile': Math.round(d.theoretical * 1000) / 1000,
    'Sample Quantile': Math.round(d.sample * 1000) / 1000,
  }));
}

export function fromExportRows(rows: ExportRow[]): QQDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    
    theoretical: Number(row[numCols[0]] ?? 0),
    sample: Number(row[numCols[1]] ?? 0),

  } as QQDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : qqData;
  const allTheo = data.map(getTheoretical);
  const allSample = data.map(getSample);
  const absMax = Math.max(
  Math.abs(Math.min(...allTheo, ...allSample)),
  Math.abs(Math.max(...allTheo, ...allSample)),
);
  return {
    qqData: data,
    axisDomain: [-(absMax + 0.5), absMax + 0.5],
  };
}
