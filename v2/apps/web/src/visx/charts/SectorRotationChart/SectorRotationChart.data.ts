import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface SectorDatum {
  name: string;
  relativePerformance: number; // x-axis: negative = underperforming
  momentum: number;            // y-axis: negative = weakening
  weight: number;              // bubble size (market cap weight %)
}

export const sectorData: SectorDatum[] = [
  { name: 'Technology',       relativePerformance:  4.2, momentum:  2.8, weight: 28 },
  { name: 'Healthcare',       relativePerformance:  1.5, momentum: -1.2, weight: 13 },
  { name: 'Financials',       relativePerformance:  2.1, momentum:  3.5, weight: 12 },
  { name: 'Consumer Disc.',   relativePerformance: -0.8, momentum:  1.9, weight: 10 },
  { name: 'Industrials',      relativePerformance: -1.5, momentum:  2.4, weight:  9 },
  { name: 'Energy',           relativePerformance: -3.2, momentum: -2.8, weight:  5 },
  { name: 'Consumer Staples', relativePerformance: -2.0, momentum: -0.5, weight:  7 },
  { name: 'Utilities',        relativePerformance: -2.8, momentum:  1.1, weight:  3 },
  { name: 'Materials',        relativePerformance:  0.5, momentum: -1.8, weight:  3 },
  { name: 'Real Estate',      relativePerformance: -1.2, momentum: -2.5, weight:  3 },
  { name: 'Comm. Services',   relativePerformance:  3.0, momentum:  0.8, weight:  8 },
];

export const xDomain: [number, number] = [-5, 6];
export const yDomain: [number, number] = [-4, 5];
export const weightDomain: [number, number] = [3, 28];

export function toExportRows(): ExportRow[] {
  return sectorData.map((d) => ({
    Sector: d.name,
    'Relative Performance (%)': d.relativePerformance,
    'Momentum (%)': d.momentum,
    'Market Cap Weight (%)': d.weight,
  }));
}

export function fromExportRows(rows: ExportRow[]): SectorDatum[] {
  if (!rows.length) return [];
  const nameCol = findStringColumn(rows, ['sector', 'name', 'label', 'category']);
  const perfCol = findNumericColumn(rows, ['relative', 'performance', 'relativeperformance', 'rel']);
  const momCol = findNumericColumn(rows, ['momentum', 'mom', 'trend']);
  const weightCol = findNumericColumn(rows, ['weight', 'cap', 'marketcap', 'size', 'allocation']);
  return rows.map(row => ({
    name: nameCol ? String(row[nameCol] ?? '') : '',
    relativePerformance: perfCol ? Number(row[perfCol]) || 0 : 0,
    momentum: momCol ? Number(row[momCol]) || 0 : 0,
    weight: weightCol ? Number(row[weightCol]) || 1 : 1,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : sectorData;

  const relPerfs = data.map((d) => d.relativePerformance);
  const moms = data.map((d) => d.momentum);
  const weights = data.map((d) => d.weight);

  const resolvedXDomain: [number, number] = extRows
    ? [Math.min(...relPerfs) - 1, Math.max(...relPerfs) + 1]
    : xDomain;
  const resolvedYDomain: [number, number] = extRows
    ? [Math.min(...moms) - 1, Math.max(...moms) + 1]
    : yDomain;
  const resolvedWeightDomain: [number, number] = extRows
    ? [Math.min(...weights), Math.max(...weights)]
    : weightDomain;

  return {
    sectorData: data,
    xDomain: resolvedXDomain,
    yDomain: resolvedYDomain,
    weightDomain: resolvedWeightDomain,
  };
}
