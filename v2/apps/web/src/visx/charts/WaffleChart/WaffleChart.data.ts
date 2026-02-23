import type { ExportRow } from '@core/types';
import { tokens } from '@core/theme/tokens';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface WaffleDatum {
  label: string;
  value: number;
}

/** Five categories that sum to 100 (each value = percentage). */
export const waffleData: WaffleDatum[] = [
  { label: 'Product A', value: 38 },
  { label: 'Product B', value: 24 },
  { label: 'Product C', value: 18 },
  { label: 'Product D', value: 12 },
  { label: 'Product E', value: 8 },
];

const categoryColors: string[] = [
  tokens.colors.series.blue,
  tokens.colors.series.teal,
  tokens.colors.series.emerald,
  tokens.colors.series.amber,
  tokens.colors.series.red,
];

export interface GridCell {
  row: number;
  col: number;
  category: string;
  color: string;
}

/**
 * Pre-compute 100 grid cells (10 x 10).
 * Fill order: left-to-right, bottom-to-top — row 9 (bottom) fills first.
 */
function buildGrid(): GridCell[] {
  const cells: GridCell[] = [];
  let categoryIndex = 0;
  let remaining = waffleData[0].value;

  // Iterate bottom-to-top (row 9 first), left-to-right within each row
  for (let row = 9; row >= 0; row--) {
    for (let col = 0; col < 10; col++) {
      cells.push({
        row,
        col,
        category: waffleData[categoryIndex].label,
        color: categoryColors[categoryIndex],
      });

      remaining -= 1;
      while (remaining <= 0 && categoryIndex < waffleData.length - 1) {
        categoryIndex += 1;
        remaining += waffleData[categoryIndex].value;
      }
    }
  }
  return cells;
}

export const gridCells: GridCell[] = buildGrid();

export const getCategory = (d: GridCell) => d.category;
export const getColor = (d: GridCell) => d.color;

export function toExportRows(): ExportRow[] {
  return waffleData.map((d) => ({
    Category: d.label,
    Percentage: d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): WaffleDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['label', 'name', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    label: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,

  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : waffleData;
  // Rebuild grid cells from data
  const cells: GridCell[] = [];
  if (data.length > 0) {
    let categoryIndex = 0;
    let remaining = data[0].value;
    for (let row = 9; row >= 0; row--) {
      for (let col = 0; col < 10; col++) {
        cells.push({
          row,
          col,
          category: data[categoryIndex].label,
          color: categoryColors[categoryIndex % categoryColors.length],
        });
        remaining -= 1;
        while (remaining <= 0 && categoryIndex < data.length - 1) {
          categoryIndex += 1;
          remaining += data[categoryIndex].value;
        }
      }
    }
  }
  return {
    waffleData: data,
    gridCells: extRows ? cells : gridCells,
  };
}
