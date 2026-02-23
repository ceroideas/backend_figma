import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

/* ── Types ──────────────────────────────────────────────────────────── */

export interface AdoptionDatum {
  x: number;
  y: number;
}

export interface AdoptionSegment {
  key: string;
  label: string;
  percentage: string;
  xStart: number;
  xEnd: number;
}

/* ── Bell-curve data (~100 points, normal distribution) ─────────────── */

const POINTS = 101;
const MEAN = 50;
const STD = 15;

export const curveData: AdoptionDatum[] = Array.from({ length: POINTS }, (_, i) => {
  const x = i; // 0..100
  const y = Math.exp(-0.5 * Math.pow((x - MEAN) / STD, 2));
  return { x, y };
});

/* ── Segment definitions ────────────────────────────────────────────── */

export const segments: AdoptionSegment[] = [
  { key: 'innovators',     label: 'Innovators',      percentage: '2.5%',  xStart: 0,  xEnd: 16 },
  { key: 'earlyAdopters',  label: 'Early Adopters',   percentage: '13.5%', xStart: 16, xEnd: 34 },
  { key: 'earlyMajority',  label: 'Early Majority',   percentage: '34%',   xStart: 34, xEnd: 50 },
  { key: 'lateMajority',   label: 'Late Majority',    percentage: '34%',   xStart: 50, xEnd: 66 },
  { key: 'laggards',       label: 'Laggards',         percentage: '16%',   xStart: 66, xEnd: 100 },
];

/* ── Accessors ──────────────────────────────────────────────────────── */

export const getX = (d: AdoptionDatum) => d.x;
export const getY = (d: AdoptionDatum) => d.y;

export const xDomain: [number, number] = [0, 100];
export const yMax = Math.max(...curveData.map(getY));
export const yDomain: [number, number] = [0, yMax * 1.1];

/* ── Export helper ──────────────────────────────────────────────────── */

export function toExportRows(): ExportRow[] {
  return curveData.map((d) => ({
    X: d.x,
    Y: Math.round(d.y * 10000) / 10000,
    Segment:
      segments.find((s) => d.x >= s.xStart && d.x < s.xEnd)?.label ??
      segments[segments.length - 1].label,
  }));
}

export function fromExportRows(rows: ExportRow[]): AdoptionDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    
    x: Number(row[numCols[0]] ?? 0),
    y: Number(row[numCols[1]] ?? 0),

  } as AdoptionDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : curveData;
  const computedYMax = Math.max(...data.map(getY));
  return {
    curveData: data,
    yMax: computedYMax,
    yDomain: [0, computedYMax * 1.1] as [number, number],
  };
}
