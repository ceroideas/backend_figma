import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn, numericColumns } from '@core/data';

export interface VoronoiDatum {
  id: string;
  x: number;
  y: number;
  category: string;
  value: number;
}

const CATEGORIES = ['Alpha', 'Beta', 'Gamma', 'Delta'] as const;

/**
 * 25 deterministic points distributed across the unit square.
 * Positions use the golden-angle spiral to avoid clustering.
 */
function generatePoints(): VoronoiDatum[] {
  const PHI_INV = 0.6180339887; // 1 / golden ratio
  const points: VoronoiDatum[] = [];

  for (let i = 0; i < 25; i++) {
    const angle = i * PHI_INV * 2 * Math.PI;
    const radius = 0.35 + 0.15 * Math.sin(i * 1.3);
    const cx = 0.5 + radius * Math.cos(angle);
    const cy = 0.5 + radius * Math.sin(angle);

    // Clamp to [0.05, 0.95] range
    const x = Math.min(0.95, Math.max(0.05, cx));
    const y = Math.min(0.95, Math.max(0.05, cy));

    // Deterministic value 10-100 using a simple hash
    const value = 10 + ((i * 37 + 13) % 91);

    points.push({
      id: `v${i + 1}`,
      x: Math.round(x * 1000) / 1000,
      y: Math.round(y * 1000) / 1000,
      category: CATEGORIES[i % 4],
      value,
    });
  }

  return points;
}

export const voronoiData: VoronoiDatum[] = generatePoints();

export const categories = [...new Set(voronoiData.map((d) => d.category))];

export const getId = (d: VoronoiDatum) => d.id;
export const getX = (d: VoronoiDatum) => d.x;
export const getY = (d: VoronoiDatum) => d.y;
export const getCategory = (d: VoronoiDatum) => d.category;
export const getValue = (d: VoronoiDatum) => d.value;

export function toExportRows(): ExportRow[] {
  return voronoiData.map((d) => ({
    ID: d.id,
    X: d.x,
    Y: d.y,
    Category: d.category,
    Value: d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): VoronoiDatum[] {
  if (!rows.length) return [];
  const idCol = findStringColumn(rows, ['id', 'identifier', 'point']);
  const catCol = findStringColumn(rows, ['category', 'group', 'class']);
  const nums = numericColumns(rows);
  const xCol = findColumn(rows, ['x', 'longitude', 'lon'], (v) => typeof v === 'number') ?? nums[0] ?? null;
  const yCol = findColumn(rows, ['y', 'latitude', 'lat'], (v) => typeof v === 'number') ?? nums[1] ?? null;
  const valCol = findNumericColumn(rows, ['value', 'weight', 'size', 'amount']) ?? nums[2] ?? null;

  return rows.map((row, i) => ({
    id: idCol ? String(row[idCol] ?? '') : `v${i + 1}`,
    x: xCol ? Number(row[xCol] ?? 0) || 0 : 0,
    y: yCol ? Number(row[yCol] ?? 0) || 0 : 0,
    category: catCol ? String(row[catCol] ?? '') : 'A',
    value: valCol ? Number(row[valCol] ?? 0) || 0 : 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : voronoiData;
  return {
    voronoiData: data,
    categories: [...new Set(data.map((d) => d.category))],
  };
}
