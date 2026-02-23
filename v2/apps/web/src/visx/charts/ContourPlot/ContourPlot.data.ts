import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface ContourDatum {
  x: number;
  y: number;
}

export interface DensityCell {
  x: number;
  y: number;
  density: number;
}

// ---------------------------------------------------------------------------
// Deterministic scatter data: 150 points in 3 clusters (sin-based formulas)
// ---------------------------------------------------------------------------

function makeCluster(
  cx: number,
  cy: number,
  spread: number,
  count: number,
  seed: number,
): ContourDatum[] {
  const pts: ContourDatum[] = [];
  for (let i = 0; i < count; i++) {
    const t = seed + i;
    const angle = t * 2.399963; // golden angle in radians
    const r = spread * Math.sqrt((i + 1) / count);
    const jitterX = Math.sin(t * 3.17) * spread * 0.35;
    const jitterY = Math.cos(t * 2.73) * spread * 0.35;
    pts.push({
      x: cx + r * Math.cos(angle) + jitterX,
      y: cy + r * Math.sin(angle) + jitterY,
    });
  }
  return pts;
}

const cluster1 = makeCluster(30, 70, 15, 60, 0);
const cluster2 = makeCluster(60, 40, 12, 50, 100);
const cluster3 = makeCluster(75, 75, 10, 40, 200);

export const contourData: ContourDatum[] = [
  ...cluster1,
  ...cluster2,
  ...cluster3,
];

// ---------------------------------------------------------------------------
// Accessors
// ---------------------------------------------------------------------------

export const getX = (d: ContourDatum) => d.x;
export const getY = (d: ContourDatum) => d.y;

// ---------------------------------------------------------------------------
// Domain extents
// ---------------------------------------------------------------------------

export const xExtent: [number, number] = [
  Math.min(...contourData.map(getX)) - 5,
  Math.max(...contourData.map(getX)) + 5,
];

export const yExtent: [number, number] = [
  Math.min(...contourData.map(getY)) - 5,
  Math.max(...contourData.map(getY)) + 5,
];

// ---------------------------------------------------------------------------
// Kernel density estimation on a 30x30 grid
// ---------------------------------------------------------------------------

const GRID_SIZE = 30;
const BANDWIDTH = 8; // Gaussian kernel bandwidth

function gaussian(dist: number, bw: number): number {
  const norm = dist / bw;
  return Math.exp(-0.5 * norm * norm);
}

function buildDensityGrid(): DensityCell[] {
  const xStep = (xExtent[1] - xExtent[0]) / (GRID_SIZE - 1);
  const yStep = (yExtent[1] - yExtent[0]) / (GRID_SIZE - 1);
  const cells: DensityCell[] = [];

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const gx = xExtent[0] + col * xStep;
      const gy = yExtent[0] + row * yStep;
      let sum = 0;

      for (const pt of contourData) {
        const dx = gx - pt.x;
        const dy = gy - pt.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        sum += gaussian(dist, BANDWIDTH);
      }

      cells.push({ x: gx, y: gy, density: sum });
    }
  }

  return cells;
}

export const densityGrid: DensityCell[] = buildDensityGrid();

export const maxDensity = Math.max(...densityGrid.map((c) => c.density));

// 6 evenly-spaced contour level thresholds
export const contourLevels: number[] = Array.from({ length: 6 }, (_, i) =>
  ((i + 1) / 7) * maxDensity,
);

// ---------------------------------------------------------------------------
// Export helper
// ---------------------------------------------------------------------------

export function toExportRows(): ExportRow[] {
  return contourData.map((d) => ({
    X: Math.round(d.x * 100) / 100,
    Y: Math.round(d.y * 100) / 100,
  }));
}

export function fromExportRows(rows: ExportRow[]): ContourDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    
    x: Number(row[numCols[0]] ?? 0),
    y: Number(row[numCols[1]] ?? 0),

  } as ContourDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : contourData;
  return {
    contourData: data,
    xExtent: [
  Math.min(...data.map(getX)) - 5,
  Math.max(...data.map(getX)) + 5,
],
    yExtent: [
  Math.min(...data.map(getY)) - 5,
  Math.max(...data.map(getY)) + 5,
],
  };
}
