import type { ExportRow } from '@core/types';
import { tokens } from '@core/theme/tokens';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface UnitChartDatum {
  label: string;
  count: number;
  color: string;
}

/** @deprecated Use UnitChartDatum instead */
export type UnitCategory = UnitChartDatum;

/**
 * ISOTYPE-style unit data: 4 categories with small integer counts.
 * Each unit square represents one item.
 */
export const unitData: UnitChartDatum[] = [
  { label: 'Renewable Energy', count: 14, color: tokens.colors.series.emerald },
  { label: 'Natural Gas', count: 9, color: tokens.colors.series.teal },
  { label: 'Coal', count: 6, color: tokens.colors.series.amber },
  { label: 'Nuclear', count: 4, color: tokens.colors.series.violet },
];

export const maxCount = Math.max(...unitData.map((d) => d.count));

export interface UnitCell {
  category: string;
  color: string;
  row: number;    // category row index
  col: number;    // unit index within category
  globalIndex: number;
}

/**
 * Pre-compute all unit cells: each category is a row,
 * each unit is a column within that row.
 */
function buildCells(): UnitCell[] {
  const cells: UnitCell[] = [];
  let globalIndex = 0;

  for (let row = 0; row < unitData.length; row++) {
    const cat = unitData[row];
    for (let col = 0; col < cat.count; col++) {
      cells.push({
        category: cat.label,
        color: cat.color,
        row,
        col,
        globalIndex,
      });
      globalIndex++;
    }
  }

  return cells;
}

export const unitCells: UnitCell[] = buildCells();
export const totalUnits = unitData.reduce((s, d) => s + d.count, 0);

export function toExportRows(): ExportRow[] {
  return unitData.map((d) => ({
    Category: d.label,
    Count: d.count,
    Percentage: Math.round((d.count / totalUnits) * 1000) / 10,
  }));
}

export function fromExportRows(rows: ExportRow[]): UnitChartDatum[] {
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

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : unitData;
  return {
    unitData: data,
    maxCount: Math.max(...data.map((d) => d.count)),
    totalUnits: data.reduce((s, d) => s + d.count, 0),
  };
}
