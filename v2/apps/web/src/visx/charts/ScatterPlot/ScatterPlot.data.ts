import datasets from '../../core/data/datasets.json';
import type { ExportRow } from '@core/types';
import { padDomain } from '@core/utils/domainPad';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface ScatterDatum {
  x: number;
  y: number;
  size: number;
  category: string;
}

const raw = datasets.scatter.metrics;

export const scatterData: ScatterDatum[] = raw.map((d) => ({
  x: d.x,
  y: d.y,
  size: d.size,
  category: d.category,
}));

export const getX = (d: ScatterDatum) => d.x;
export const getY = (d: ScatterDatum) => d.y;
export const getSize = (d: ScatterDatum) => d.size;
export const getCategory = (d: ScatterDatum) => d.category;

export const categories = [...new Set(scatterData.map(getCategory))];

export const xDomain = padDomain(
  Math.min(...scatterData.map(getX)),
  Math.max(...scatterData.map(getX)),
  0.05,
);
export const yDomain = padDomain(
  Math.min(...scatterData.map(getY)),
  Math.max(...scatterData.map(getY)),
  0.05,
);
export const sizeDomain = [
  Math.min(...scatterData.map(getSize)),
  Math.max(...scatterData.map(getSize)),
];

export function toExportRows(): ExportRow[] {
  return raw.map((d) => ({
    X: d.x,
    Y: d.y,
    Size: d.size,
    Category: d.category,
  }));
}

export function fromExportRows(rows: ExportRow[]): ScatterDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['category', 'name', 'label', 'group', 'type']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    category: String(row[labelKey] ?? ''),
    x: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    y: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    size: Number(row[numCols[2] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : scatterData;
  return {
    scatterData: data,
    categories: [...new Set(data.map(getCategory))],
    xDomain: padDomain(
  Math.min(...data.map(getX)),
  Math.max(...data.map(getX)),
  0.05,
),
    yDomain: padDomain(
  Math.min(...data.map(getY)),
  Math.max(...data.map(getY)),
  0.05,
),
    sizeDomain: [
  Math.min(...data.map(getSize)),
  Math.max(...data.map(getSize)),
],
  };
}
