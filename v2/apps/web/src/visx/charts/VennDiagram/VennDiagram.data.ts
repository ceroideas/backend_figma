import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface VennDiagramDatum {
  id: string;
  label: string;
  count: number;
}

export type VennRegion = VennDiagramDatum;

/**
 * Three-set Venn diagram representing user engagement channels.
 * Sets: Email, Social, Organic — with all intersection counts.
 */
export const sets = ['Email', 'Social', 'Organic'] as const;

export const vennData: VennRegion[] = [
  { id: 'A',     label: 'Email only',          count: 245 },
  { id: 'B',     label: 'Social only',         count: 312 },
  { id: 'C',     label: 'Organic only',        count: 198 },
  { id: 'AB',    label: 'Email & Social',      count: 87 },
  { id: 'BC',    label: 'Social & Organic',    count: 64 },
  { id: 'AC',    label: 'Email & Organic',     count: 53 },
  { id: 'ABC',   label: 'All three',           count: 31 },
];

export const getRegionId = (d: VennRegion) => d.id;
export const getRegionLabel = (d: VennRegion) => d.label;
export const getRegionCount = (d: VennRegion) => d.count;

/** Total count for a given set (sum of all regions it participates in) */
export function getSetTotal(set: 'A' | 'B' | 'C'): number {
  return vennData
    .filter((d) => d.id.includes(set))
    .reduce((sum, d) => sum + d.count, 0);
}

/**
 * Pre-computed circle positions for 3 circles at 120 degrees apart.
 * Returns { cx, cy } in a 0-1 coordinate space centered at 0.5, 0.5.
 */
export function getCirclePositions(radius: number): Array<{ cx: number; cy: number; set: string }> {
  const centerX = 0.5;
  const centerY = 0.5;
  const offset = radius * 0.55; // Overlap amount

  return [
    { cx: centerX,                                   cy: centerY - offset * 0.7,  set: 'Email' },
    { cx: centerX - offset * Math.cos(Math.PI / 6),  cy: centerY + offset * 0.35, set: 'Social' },
    { cx: centerX + offset * Math.cos(Math.PI / 6),  cy: centerY + offset * 0.35, set: 'Organic' },
  ];
}

/**
 * Pre-computed label positions for each Venn region.
 * Returns positions in 0-1 coordinate space.
 */
export function getRegionLabelPositions(radius: number): Array<{ id: string; x: number; y: number }> {
  const positions = getCirclePositions(radius);
  const [a, b, c] = positions;

  return [
    // Single-set regions — offset outward from center
    { id: 'A',   x: a.cx,                         y: a.cy - radius * 0.25 },
    { id: 'B',   x: b.cx - radius * 0.22,         y: b.cy + radius * 0.15 },
    { id: 'C',   x: c.cx + radius * 0.22,         y: c.cy + radius * 0.15 },
    // Two-set intersections — midpoints
    { id: 'AB',  x: (a.cx + b.cx) / 2,            y: (a.cy + b.cy) / 2 },
    { id: 'BC',  x: (b.cx + c.cx) / 2,            y: (b.cy + c.cy) / 2 + radius * 0.08 },
    { id: 'AC',  x: (a.cx + c.cx) / 2,            y: (a.cy + c.cy) / 2 },
    // Triple intersection — center
    { id: 'ABC', x: (a.cx + b.cx + c.cx) / 3,     y: (a.cy + b.cy + c.cy) / 3 },
  ];
}

export function toExportRows(): ExportRow[] {
  return vennData.map((d) => ({
    Region: d.label,
    Count: d.count,
  }));
}

export function fromExportRows(rows: ExportRow[]): VennRegion[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['id', 'identifier', 'key', 'code']);
  const valueKey = findNumericColumn(rows, ['count']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    id: String(row[labelKey] ?? ''),
    count: Number(row[valueKey] ?? 0) || 0,
    label: '',
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : vennData;
  return {
    vennData: data,
    sets,
  };
}
