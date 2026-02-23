import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface LifecycleDatum {
  x: number;
  y: number;
}

export interface Stage {
  name: string;
  startX: number;
  endX: number;
}

// S-curve generator: sigmoid rise to peak ~55, then gradual decline
function generateSCurve(count: number): LifecycleDatum[] {
  const points: LifecycleDatum[] = [];
  for (let i = 0; i <= count; i++) {
    const x = (i / count) * 100;

    // Rising sigmoid component: steep growth centered at x=25
    const rise = 1 / (1 + Math.exp(-0.18 * (x - 25)));

    // Decline component: gentle falloff after peak
    const decline = 1 / (1 + Math.exp(0.08 * (x - 72)));

    // Combine: peak around x=55, max value ~100
    const y = rise * decline * 108;

    points.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 100) / 100 });
  }
  return points;
}

export const lifecycleData: LifecycleDatum[] = generateSCurve(60);

export const stages: Stage[] = [
  { name: 'Introduction', startX: 0, endX: 15 },
  { name: 'Growth', startX: 15, endX: 40 },
  { name: 'Maturity', startX: 40, endX: 70 },
  { name: 'Decline', startX: 70, endX: 100 },
];

export const getX = (d: LifecycleDatum) => d.x;
export const getY = (d: LifecycleDatum) => d.y;

export const xDomain: [number, number] = [0, 100];
export const yDomain: [number, number] = [0, Math.max(...lifecycleData.map(getY)) * 1.1];

export function toExportRows(): ExportRow[] {
  return lifecycleData.map((d) => {
    const stage = stages.find((s) => d.x >= s.startX && d.x < s.endX) ?? stages[stages.length - 1];
    return {
      Time: d.x,
      Sales: d.y,
      Stage: stage.name,
    };
  });
}

export function fromExportRows(rows: ExportRow[]): LifecycleDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    
    x: Number(row[numCols[0]] ?? 0),
    y: Number(row[numCols[1]] ?? 0),

  } as LifecycleDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : lifecycleData;
  return {
    lifecycleData: data,
    yDomain: [0, Math.max(...data.map(getY)) * 1.1],
  };
}
