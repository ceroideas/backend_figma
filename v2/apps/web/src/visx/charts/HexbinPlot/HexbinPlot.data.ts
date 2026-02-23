import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface HexbinDatum {
  x: number;
  y: number;
}

export interface HexCell {
  cx: number;
  cy: number;
  count: number;
}

// ---------------------------------------------------------------------------
// Deterministic clustered data (200 points, 3 clusters)
// ---------------------------------------------------------------------------

function generateCluster(
  cx: number,
  cy: number,
  n: number,
  spread: number,
  seed: number,
): HexbinDatum[] {
  const points: HexbinDatum[] = [];
  for (let i = 0; i < n; i++) {
    // Deterministic pseudo-random offsets using sin/cos
    const angle = seed + i * 2.399_963; // golden angle in radians
    const r = spread * Math.abs(Math.sin(seed * 3.1 + i * 1.7));
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    points.push({ x, y });
  }
  return points;
}

export const hexbinData: HexbinDatum[] = [
  ...generateCluster(25, 60, 80, 14, 1.0),
  ...generateCluster(65, 35, 70, 12, 2.5),
  ...generateCluster(50, 80, 50, 10, 4.0),
];

// ---------------------------------------------------------------------------
// Hex binning logic
// ---------------------------------------------------------------------------

/**
 * Compute hex bins from a set of points.
 *
 * Flat-top hexagons with the given `radius` (circumradius).  Points are
 * mapped through the provided x/y scales before binning so that the hex
 * grid lives in pixel space.
 */
export function computeHexBins(
  points: HexbinDatum[],
  radius: number,
  xScale: (v: number) => number,
  yScale: (v: number) => number,
): HexCell[] {
  // Flat-top hex geometry
  const hexWidth = radius * 2;
  const hexHeight = Math.sqrt(3) * radius;

  const buckets = new Map<string, { sx: number; sy: number; count: number }>();

  for (const p of points) {
    const px = xScale(p.x);
    const py = yScale(p.y);

    // Column / row in hex grid
    const col = Math.round(px / (hexWidth * 0.75));
    const row = Math.round((py - (col % 2 === 0 ? 0 : hexHeight / 2)) / hexHeight);

    const key = `${col}:${row}`;
    const cx = col * hexWidth * 0.75;
    const cy = row * hexHeight + (col % 2 === 0 ? 0 : hexHeight / 2);

    const existing = buckets.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      buckets.set(key, { sx: cx, sy: cy, count: 1 });
    }
  }

  return Array.from(buckets.values()).map((b) => ({
    cx: b.sx,
    cy: b.sy,
    count: b.count,
  }));
}

// ---------------------------------------------------------------------------
// Hex polygon path helper
// ---------------------------------------------------------------------------

/** Return SVG polygon points string for a flat-top hexagon centred at (0,0). */
export function hexagonPoints(radius: number): string {
  const points: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    points.push(`${radius * Math.cos(angle)},${radius * Math.sin(angle)}`);
  }
  return points.join(' ');
}

// ---------------------------------------------------------------------------
// Accessors
// ---------------------------------------------------------------------------

export const getX = (d: HexbinDatum) => d.x;
export const getY = (d: HexbinDatum) => d.y;

export const xDomain: [number, number] = [
  Math.min(...hexbinData.map(getX)) - 5,
  Math.max(...hexbinData.map(getX)) + 5,
];
export const yDomain: [number, number] = [
  Math.min(...hexbinData.map(getY)) - 5,
  Math.max(...hexbinData.map(getY)) + 5,
];

// ---------------------------------------------------------------------------
// Export helper
// ---------------------------------------------------------------------------

export function toExportRows(): ExportRow[] {
  return hexbinData.map((d) => ({
    X: d.x,
    Y: d.y,
  }));
}

export function fromExportRows(rows: ExportRow[]): HexbinDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    
    x: Number(row[numCols[0]] ?? 0),
    y: Number(row[numCols[1]] ?? 0),

  } as HexbinDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : hexbinData;
  return {
    hexbinData: data,
    xDomain: [
  Math.min(...data.map(getX)) - 5,
  Math.max(...data.map(getX)) + 5,
],
    yDomain: [
  Math.min(...data.map(getY)) - 5,
  Math.max(...data.map(getY)) + 5,
],
  };
}
