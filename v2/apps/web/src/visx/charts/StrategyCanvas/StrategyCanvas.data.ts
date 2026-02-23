import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export const factors = ['Price', 'Quality', 'Technology', 'Brand', 'Distribution', 'Service', 'Innovation'];

export interface StrategyCanvasDatum {
  name: string;
  values: number[];
}

export const strategyCanvasData: StrategyCanvasDatum[] = [
  { name: 'Our Company', values: [4, 8, 9, 6, 5, 8, 9] },
  { name: 'Competitor A', values: [7, 7, 5, 8, 8, 6, 4] },
  { name: 'Competitor B', values: [8, 5, 4, 5, 7, 5, 3] },
];
export const competitors = strategyCanvasData;

export const yDomain: [number, number] = [0, 10];

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  factors.forEach((factor, i) => {
    const row: ExportRow = { Factor: factor };
    competitors.forEach((c) => { row[c.name] = c.values[i]; });
    rows.push(row);
  });
  return rows;
}

export function fromExportRows(rows: ExportRow[]): StrategyCanvasDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  if (!numCols.length) return [];
  return numCols.map((col) => ({
    name: col,
    values: rows.map((r) => Number(r[col] ?? 0) || 0),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const parsed = fromExportRows(extRows);
    const factorCol = findStringColumn(extRows, ['factor', 'category', 'dimension', 'attribute', 'criteria']);
    const parsedFactors = factorCol
      ? extRows.map((r) => String(r[factorCol] ?? ''))
      : extRows.map((_, i) => `Factor ${i + 1}`);
    const allValues = parsed.flatMap((c) => c.values);
    const maxVal = allValues.length ? Math.max(...allValues) : 10;
    return {
      competitors: parsed,
      factors: parsedFactors,
      yDomain: [0, Math.ceil(maxVal * 1.1)] as [number, number],
    };
  }
  return {
    competitors,
    factors,
    yDomain,
  };
}
