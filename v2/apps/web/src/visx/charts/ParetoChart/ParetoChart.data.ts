import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface ParetoDatum {
  category: string;
  count: number;
  cumulative: number;
}

const raw = [
  { category: 'Missing Parts', count: 120 },
  { category: 'Surface Defects', count: 95 },
  { category: 'Wrong Dimensions', count: 72 },
  { category: 'Color Mismatch', count: 54 },
  { category: 'Weld Failures', count: 38 },
  { category: 'Alignment Issues', count: 26 },
  { category: 'Material Cracks', count: 18 },
  { category: 'Label Errors', count: 12 },
  { category: 'Other', count: 9 },
].sort((a, b) => b.count - a.count);

const total = raw.reduce((sum, d) => sum + d.count, 0);

let running = 0;
export const paretoData: ParetoDatum[] = raw.map((d) => {
  running += d.count;
  return {
    category: d.category,
    count: d.count,
    cumulative: (running / total) * 100,
  };
});

export const getCategory = (d: ParetoDatum) => d.category;
export const getCount = (d: ParetoDatum) => d.count;
export const getCumulative = (d: ParetoDatum) => d.cumulative;

export const xDomain = paretoData.map(getCategory);
export const countDomain = [0, Math.ceil(Math.max(...paretoData.map(getCount)) * 1.1)];
export const cumulativeDomain = [0, 100];

export function toExportRows(): ExportRow[] {
  return paretoData.map((d) => ({
    Category: d.category,
    Count: d.count,
    'Cumulative %': Math.round(d.cumulative * 10) / 10,
  }));
}

export function fromExportRows(rows: ExportRow[]): ParetoDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    category: strCol ? String(row[strCol] ?? '') : '',
    count: Number(row[numCols[0]] ?? 0),
    cumulative: Number(row[numCols[1]] ?? 0),

  } as ParetoDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : paretoData;
  return {
    paretoData: data,
    xDomain: data.map(getCategory),
    countDomain: [0, Math.ceil(Math.max(...data.map(getCount)) * 1.1)],
  };
}
