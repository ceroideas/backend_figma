import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findNumericColumn } from '@core/data';

export interface ConfidenceBandDatum {
  x: number;
  y: number;
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  se: number;        // standard error of residuals
  ssx: number;       // sum of squared deviations of x from mean
  xMean: number;
  n: number;
}

export interface BandPoint {
  x: number;
  yHat: number;
  ciLow: number;
  ciHigh: number;
  piLow: number;
  piHigh: number;
}

/** 30 inline data points: "Ad Spend ($K) vs Revenue ($K)" */
export const confidenceBandData: ConfidenceBandDatum[] = [
  { x: 10, y: 42 }, { x: 15, y: 55 }, { x: 18, y: 48 }, { x: 22, y: 63 },
  { x: 25, y: 72 }, { x: 28, y: 68 }, { x: 30, y: 80 }, { x: 33, y: 78 },
  { x: 35, y: 88 }, { x: 38, y: 85 }, { x: 40, y: 95 }, { x: 42, y: 92 },
  { x: 45, y: 100 }, { x: 48, y: 105 }, { x: 50, y: 108 }, { x: 52, y: 112 },
  { x: 55, y: 115 }, { x: 58, y: 120 }, { x: 60, y: 125 }, { x: 62, y: 118 },
  { x: 65, y: 130 }, { x: 68, y: 135 }, { x: 70, y: 140 }, { x: 72, y: 132 },
  { x: 75, y: 145 }, { x: 78, y: 150 }, { x: 80, y: 148 }, { x: 85, y: 158 },
  { x: 90, y: 165 }, { x: 95, y: 175 },
];

export const getX = (d: ConfidenceBandDatum) => d.x;
export const getY = (d: ConfidenceBandDatum) => d.y;

/** OLS regression via normal equations */
function computeRegression(data: ConfidenceBandDatum[]): RegressionResult {
  const n = data.length;
  const sumX = data.reduce((s, d) => s + d.x, 0);
  const sumY = data.reduce((s, d) => s + d.y, 0);
  const sumXY = data.reduce((s, d) => s + d.x * d.y, 0);
  const sumX2 = data.reduce((s, d) => s + d.x * d.x, 0);
  const xMean = sumX / n;
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  const ssx = sumX2 - sumX * sumX / n;
  const residuals = data.map(d => d.y - (slope * d.x + intercept));
  const sse = residuals.reduce((s, r) => s + r * r, 0);
  const se = Math.sqrt(sse / (n - 2));
  return { slope, intercept, se, ssx, xMean, n };
}

/** Generate band points along x range */
function computeBands(reg: RegressionResult, xMin: number, xMax: number, steps: number): BandPoint[] {
  const { slope, intercept, se, ssx, xMean, n } = reg;
  const tCrit = 2.048; // t(0.025, ~28 df) ≈ 2.048
  const points: BandPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = xMin + (xMax - xMin) * (i / steps);
    const yHat = slope * x + intercept;
    const dx = x - xMean;
    const seMean = se * Math.sqrt(1 / n + (dx * dx) / ssx);
    const sePred = se * Math.sqrt(1 + 1 / n + (dx * dx) / ssx);
    points.push({
      x,
      yHat,
      ciLow: yHat - tCrit * seMean,
      ciHigh: yHat + tCrit * seMean,
      piLow: yHat - tCrit * sePred,
      piHigh: yHat + tCrit * sePred,
    });
  }
  return points;
}

export function toExportRows(): ExportRow[] {
  return confidenceBandData.map(d => ({
    'Ad Spend ($K)': d.x,
    'Revenue ($K)': d.y,
  }));
}

export function fromExportRows(rows: ExportRow[]): ConfidenceBandDatum[] {
  const xCol = findNumericColumn(rows, ['x', 'ad spend', 'spend', 'input']);
  const yCol = findNumericColumn(rows, ['y', 'revenue', 'output', 'value']);
  if (!xCol || !yCol) return [];
  return rows.map(r => ({
    x: Number(r[xCol]) || 0,
    y: Number(r[yCol]) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : confidenceBandData;
  if (data.length < 3) {
    return {
      data: confidenceBandData,
      regression: computeRegression(confidenceBandData),
      bands: computeBands(computeRegression(confidenceBandData), 5, 100, 80),
      xDomain: [5, 100] as [number, number],
      yDomain: padDomainFromZero(180, 0.1),
    };
  }
  const xs = data.map(d => d.x);
  const ys = data.map(d => d.y);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const reg = computeRegression(data);
  const bands = computeBands(reg, xMin - (xMax - xMin) * 0.05, xMax + (xMax - xMin) * 0.05, 80);
  const allYs = [...ys, ...bands.map(b => b.piHigh), ...bands.map(b => b.piLow)];
  return {
    data,
    regression: reg,
    bands,
    xDomain: [xMin - (xMax - xMin) * 0.05, xMax + (xMax - xMin) * 0.05] as [number, number],
    yDomain: padDomainFromZero(Math.max(...allYs), 0.1),
  };
}
