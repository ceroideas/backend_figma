import type { ExportRow } from '@core/types';
import { findNumericColumn, numericColumns } from '@core/data';

export interface Point {
  x: number;
  y: number;
}

export type CurveKey = 'mustBe' | 'performance' | 'delighter';

export const curveKeys: CurveKey[] = ['mustBe', 'performance', 'delighter'];

const STEPS = 50;
const X_MIN = -4.5;
const X_MAX = 4.5;

function generatePoints(fn: (x: number) => number): Point[] {
  const points: Point[] = [];
  for (let i = 0; i < STEPS; i++) {
    const x = X_MIN + (X_MAX - X_MIN) * (i / (STEPS - 1));
    points.push({ x, y: fn(x) });
  }
  return points;
}

/** Must-be: logarithmic — starts negative, plateaus near zero */
export const mustBe: Point[] = generatePoints(
  (x) => 2 * Math.log(x + 5.5) - 4,
);

/** Performance: linear diagonal */
export const performance: Point[] = generatePoints((x) => x);

/** Delighter: exponential — starts flat, rises steeply */
export const delighter: Point[] = generatePoints(
  (x) => 0.08 * Math.pow(x + 5, 2) - 4.5,
);

export const kanoData: Record<CurveKey, Point[]> = {
  mustBe,
  performance,
  delighter,
};

export const getX = (d: Point) => d.x;
export const getY = (d: Point) => d.y;

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (let i = 0; i < STEPS; i++) {
    rows.push({
      X: Number(mustBe[i].x.toFixed(3)),
      'Must-be Y': Number(mustBe[i].y.toFixed(3)),
      'Performance Y': Number(performance[i].y.toFixed(3)),
      'Delighter Y': Number(delighter[i].y.toFixed(3)),
    });
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): Record<CurveKey, Point[]> {
  if (!rows.length) return { mustBe: [], performance: [], delighter: [] };
  const xCol = findNumericColumn(rows, ['x', 'implementation', 'input']);
  const numCols = numericColumns(rows);
  const xKey = xCol ?? numCols[0];
  const yCols = numCols.filter(c => c !== xKey);

  const parseCol = (col: string | undefined): Point[] =>
    rows.map(row => ({
      x: Number(row[xKey] ?? 0) || 0,
      y: col ? (Number(row[col] ?? 0) || 0) : 0,
    }));

  return {
    mustBe: parseCol(yCols[0]),
    performance: parseCol(yCols[1]),
    delighter: parseCol(yCols[2]),
  };
}

export function resolveData(extRows?: ExportRow[]) {
  if (!extRows) {
    return { kanoData, curveKeys };
  }
  const parsed = fromExportRows(extRows);
  return { kanoData: parsed, curveKeys };
}
