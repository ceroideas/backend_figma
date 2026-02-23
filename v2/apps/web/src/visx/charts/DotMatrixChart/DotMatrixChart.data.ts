import type { ExportRow } from '@core/types';
import { tokens } from '@core/theme/tokens';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface DotMatrixDatum {
  label: string;
  count: number;
  color: string;
}

/** Four clinical-trial outcome categories summing to 100. */
export const dotMatrixData: DotMatrixDatum[] = [
  { label: 'Complete Recovery', count: 62, color: tokens.colors.series.emerald },
  { label: 'Partial Recovery',  count: 18, color: tokens.colors.series.teal },
  { label: 'No Change',         count: 14, color: tokens.colors.series.cyan },
  { label: 'Adverse Effects',   count: 6,  color: tokens.colors.series.red },
];

export interface GridCell {
  row: number;
  col: number;
  /** Flat index 0-99 (row-major, top-left = 0). */
  index: number;
  category: string;
  color: string;
}

/**
 * Build 100 grid cells (10 cols x 10 rows) from data.
 * Fill order: left-to-right, top-to-bottom (row 0 first).
 */
function buildGrid(data: DotMatrixDatum[]): GridCell[] {
  if (!data.length) return [];
  const cells: GridCell[] = [];
  let categoryIndex = 0;
  let remaining = data[0].count;

  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 10; col++) {
      cells.push({
        row,
        col,
        index: row * 10 + col,
        category: data[categoryIndex].label,
        color: data[categoryIndex].color,
      });

      remaining -= 1;
      while (remaining <= 0 && categoryIndex < data.length - 1) {
        categoryIndex += 1;
        remaining += data[categoryIndex].count;
      }
    }
  }
  return cells;
}

export const gridCells: GridCell[] = buildGrid(dotMatrixData);

export const getCategory = (d: GridCell) => d.category;
export const getColor = (d: GridCell) => d.color;

/** Build a lookup: category label -> count. */
export const countLookup: Record<string, number> = Object.fromEntries(
  dotMatrixData.map((d) => [d.label, d.count]),
);

export function toExportRows(): ExportRow[] {
  return dotMatrixData.map((d) => ({
    Category: d.label,
    Count: d.count,
    Percentage: d.count, // each dot = 1%
  }));
}

export function fromExportRows(rows: ExportRow[]): DotMatrixDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['label', 'name', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['count']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    label: String(row[labelKey] ?? ''),
    count: Number(row[valueKey] ?? 0) || 0,
    color: '',
  }));
}

const seriesColors = [
  tokens.colors.series.emerald,
  tokens.colors.series.teal,
  tokens.colors.series.cyan,
  tokens.colors.series.red,
  tokens.colors.series.blue,
  tokens.colors.series.amber,
  tokens.colors.series.violet,
  tokens.colors.series.orange,
  tokens.colors.series.pink,
  tokens.colors.series.green,
];

export function resolveData(extRows?: ExportRow[]) {
  let data = extRows ? fromExportRows(extRows) : dotMatrixData;
  // Assign series colors if missing (external data)
  data = data.map((d, i) => ({
    ...d,
    color: d.color || seriesColors[i % seriesColors.length],
  }));
  return {
    dotMatrixData: data,
    gridCells: buildGrid(data),
    countLookup: Object.fromEntries(
      data.map((d) => [d.label, d.count]),
    ),
  };
}
