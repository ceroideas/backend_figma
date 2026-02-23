import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface PictogramDatum {
  label: string;
  count: number;
  total: number;
}

/** Five workforce statistics — each row uses 20 icons. */
export const pictogramData: PictogramDatum[] = [
  { label: 'Remote Workers', count: 12, total: 20 },
  { label: 'College Educated', count: 15, total: 20 },
  { label: 'Under 30', count: 7, total: 20 },
  { label: 'Women in Leadership', count: 8, total: 20 },
  { label: 'Multilingual', count: 5, total: 20 },
];

export const getLabel = (d: PictogramDatum) => d.label;
export const getCount = (d: PictogramDatum) => d.count;
export const getTotal = (d: PictogramDatum) => d.total;
export const getPercentage = (d: PictogramDatum) =>
  Math.round((d.count / d.total) * 100);

export function toExportRows(): ExportRow[] {
  return pictogramData.map((d) => ({
    Label: d.label,
    Count: d.count,
    Total: d.total,
    Percentage: Math.round((d.count / d.total) * 100),
  }));
}

export function fromExportRows(rows: ExportRow[]): PictogramDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    label: strCol ? String(row[strCol] ?? '') : '',
    count: Number(row[numCols[0]] ?? 0),
    total: Number(row[numCols[1]] ?? 0),

  } as PictogramDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : pictogramData;
  return {
    pictogramData: data,
  };
}
