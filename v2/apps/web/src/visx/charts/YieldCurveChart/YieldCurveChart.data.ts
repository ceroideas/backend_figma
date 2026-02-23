import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface YieldCurveChartDatum {
  maturity: string;
  monthsToMaturity: number;
  yield_: number;
}

export type YieldPoint = YieldCurveChartDatum;

export type CurveName = 'Current' | '1 Year Ago' | 'Inverted (2006)';

const maturities: { label: string; months: number }[] = [
  { label: '1M',  months: 1 },
  { label: '3M',  months: 3 },
  { label: '6M',  months: 6 },
  { label: '1Y',  months: 12 },
  { label: '2Y',  months: 24 },
  { label: '3Y',  months: 36 },
  { label: '5Y',  months: 60 },
  { label: '7Y',  months: 84 },
  { label: '10Y', months: 120 },
  { label: '20Y', months: 240 },
  { label: '30Y', months: 360 },
];

/** Normal yield curve — current */
const currentCurve: YieldPoint[] = maturities.map(({ label, months }) => ({
  maturity: label,
  monthsToMaturity: months,
  yield_: (() => {
    const yields: Record<string, number> = {
      '1M': 4.55, '3M': 4.60, '6M': 4.58, '1Y': 4.40,
      '2Y': 4.25, '3Y': 4.15, '5Y': 4.05, '7Y': 4.10,
      '10Y': 4.20, '20Y': 4.50, '30Y': 4.55,
    };
    return yields[label] ?? 4.0;
  })(),
}));

/** Steeper curve — 1 year ago */
const oneYearAgoCurve: YieldPoint[] = maturities.map(({ label, months }) => ({
  maturity: label,
  monthsToMaturity: months,
  yield_: (() => {
    const yields: Record<string, number> = {
      '1M': 5.30, '3M': 5.35, '6M': 5.32, '1Y': 5.15,
      '2Y': 4.80, '3Y': 4.55, '5Y': 4.30, '7Y': 4.25,
      '10Y': 4.20, '20Y': 4.45, '30Y': 4.50,
    };
    return yields[label] ?? 4.5;
  })(),
}));

/** Inverted curve — 2006 style */
const invertedCurve: YieldPoint[] = maturities.map(({ label, months }) => ({
  maturity: label,
  monthsToMaturity: months,
  yield_: (() => {
    const yields: Record<string, number> = {
      '1M': 5.10, '3M': 5.15, '6M': 5.18, '1Y': 5.20,
      '2Y': 5.05, '3Y': 4.90, '5Y': 4.75, '7Y': 4.70,
      '10Y': 4.65, '20Y': 4.60, '30Y': 4.55,
    };
    return yields[label] ?? 4.8;
  })(),
}));

export const curveNames: CurveName[] = ['Current', '1 Year Ago', 'Inverted (2006)'];

export const curves: Record<CurveName, YieldPoint[]> = {
  'Current': currentCurve,
  '1 Year Ago': oneYearAgoCurve,
  'Inverted (2006)': invertedCurve,
};

export const yieldCurveChartData: YieldPoint[] = [...currentCurve, ...oneYearAgoCurve, ...invertedCurve];

export const getMonths = (d: YieldPoint) => d.monthsToMaturity;
export const getYield = (d: YieldPoint) => d.yield_;
export const getMaturity = (d: YieldPoint) => d.maturity;

export const xDomain: [number, number] = [0, 370];
export const yDomain: [number, number] = [3.8, 5.6];

export const maturityLabels = maturities.map((m) => m.label);
export const maturityMonths = maturities.map((m) => m.months);

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const m of maturities) {
    const row: ExportRow = { Maturity: m.label };
    for (const name of curveNames) {
      const pt = curves[name].find((d) => d.maturity === m.label);
      row[name] = pt ? pt.yield_ : 0;
    }
    rows.push(row);
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): YieldPoint[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    maturity: strCol ? String(row[strCol] ?? '') : '',
    monthsToMaturity: Number(row[numCols[0]] ?? 0),
    yield_: Number(row[numCols[1]] ?? 0),

  } as YieldPoint));
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const _parsed = fromExportRows(extRows);
    if (!extRows.length) return { curves, curveNames, yDomain, maturityLabels, maturityMonths };
    const strCol = findStringColumn(extRows);
    const numCols = numericColumns(extRows);
    // Multiple numeric columns after the maturity string = multiple curves
    const curveKeys = numCols.length > 1 ? numCols.slice(0) : numCols;
    const parsedLabels = strCol ? extRows.map(r => String(r[strCol] ?? '')) : [];
    const parsedNames: CurveName[] = curveKeys.map(k => k as CurveName);
    const parsedCurves: Record<CurveName, YieldPoint[]> = {} as any;
    for (const ck of curveKeys) {
      parsedCurves[ck as CurveName] = extRows.map((row, i) => ({
        maturity: parsedLabels[i] ?? '',
        monthsToMaturity: i * (360 / Math.max(extRows.length - 1, 1)),
        yield_: Number(row[ck] ?? 0) || 0,
      }));
    }
    const allYields = Object.values(parsedCurves).flatMap(pts => pts.map(p => p.yield_));
    const minY = allYields.length ? Math.min(...allYields) : yDomain[0];
    const maxY = allYields.length ? Math.max(...allYields) : yDomain[1];
    const padding = (maxY - minY) * 0.1 || 0.2;
    const parsedMonths = parsedCurves[parsedNames[0]]?.map(p => p.monthsToMaturity) ?? maturityMonths;
    return {
      curves: parsedCurves,
      curveNames: parsedNames,
      yDomain: [minY - padding, maxY + padding] as [number, number],
      maturityLabels: parsedLabels,
      maturityMonths: parsedMonths,
    };
  }
  return {
    curves,
    curveNames,
    yDomain,
    maturityLabels,
    maturityMonths,
  };
}
