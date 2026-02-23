import type { ExportRow } from '@core/types';

export interface RidgeDatum {
  group: string;
  points: { x: number; y: number }[];
}

// Helper: generate a smooth density curve with optional bimodality and skew
function gaussian(x: number, mean: number, std: number): number {
  return Math.exp(-0.5 * ((x - mean) / std) ** 2);
}

function makeDensity(
  peaks: { mean: number; std: number; weight: number }[],
  numPoints: number = 20,
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i <= numPoints; i++) {
    const x = (i / numPoints) * 100;
    let y = 0;
    for (const peak of peaks) {
      y += peak.weight * gaussian(x, peak.mean, peak.std);
    }
    points.push({ x, y });
  }
  return points;
}

export const ridgeData: RidgeDatum[] = [
  {
    group: 'January',
    points: makeDensity([{ mean: 35, std: 12, weight: 0.8 }]),
  },
  {
    group: 'February',
    points: makeDensity([
      { mean: 30, std: 10, weight: 0.6 },
      { mean: 65, std: 8, weight: 0.5 },
    ]),
  },
  {
    group: 'March',
    points: makeDensity([{ mean: 50, std: 15, weight: 0.9 }]),
  },
  {
    group: 'April',
    points: makeDensity([
      { mean: 25, std: 8, weight: 0.4 },
      { mean: 55, std: 12, weight: 0.7 },
    ]),
  },
  {
    group: 'May',
    points: makeDensity([{ mean: 60, std: 10, weight: 0.85 }]),
  },
  {
    group: 'June',
    points: makeDensity([
      { mean: 40, std: 14, weight: 0.65 },
      { mean: 75, std: 7, weight: 0.55 },
    ]),
  },
  {
    group: 'July',
    points: makeDensity([{ mean: 45, std: 18, weight: 0.95 }]),
  },
];

export const getGroup = (d: RidgeDatum) => d.group;
export const getPoints = (d: RidgeDatum) => d.points;

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const datum of ridgeData) {
    for (const pt of datum.points) {
      rows.push({
        Group: datum.group,
        X: pt.x,
        Y: Math.round(pt.y * 1000) / 1000,
      });
    }
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): RidgeDatum[] {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  return rows.map(row => ({
    group: String(row[keys[0] ?? ''] ?? ''),
    points: '' as any,
  } as RidgeDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : ridgeData;
  return {
    ridgeData: data,
  };
}
