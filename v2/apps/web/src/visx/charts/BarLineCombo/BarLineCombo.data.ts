import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';
import { padDomainFromZero, padDomain } from '@core/utils/domainPad';

export interface BarLineComboDatum {
  month: string;
  revenue: number;
  growthRate: number;
}

export type ComboData = BarLineComboDatum;

export const comboData: ComboData[] = [
  { month: 'Jan', revenue: 152000, growthRate: 3.2 },
  { month: 'Feb', revenue: 168000, growthRate: 5.8 },
  { month: 'Mar', revenue: 195000, growthRate: 8.1 },
  { month: 'Apr', revenue: 180000, growthRate: 4.5 },
  { month: 'May', revenue: 210000, growthRate: 10.2 },
  { month: 'Jun', revenue: 245000, growthRate: 14.1 },
  { month: 'Jul', revenue: 230000, growthRate: 11.5 },
  { month: 'Aug', revenue: 215000, growthRate: -2.4 },
  { month: 'Sep', revenue: 260000, growthRate: 7.6 },
  { month: 'Oct', revenue: 285000, growthRate: 12.8 },
  { month: 'Nov', revenue: 270000, growthRate: -4.8 },
  { month: 'Dec', revenue: 320000, growthRate: 15.0 },
];

export const getMonth = (d: ComboData) => d.month;
export const getRevenue = (d: ComboData) => d.revenue;
export const getGrowthRate = (d: ComboData) => d.growthRate;

export const xDomain = comboData.map(getMonth);
export const revenueDomain = [0, Math.max(...comboData.map(getRevenue)) * 1.1];
export const growthDomain = [
  Math.min(...comboData.map(getGrowthRate)) - 2,
  Math.max(...comboData.map(getGrowthRate)) + 2,
];

export function toExportRows(): ExportRow[] {
  return comboData.map((d) => ({
    Month: d.month,
    'Revenue ($)': d.revenue,
    'YoY Growth (%)': d.growthRate,
  }));
}

export function fromExportRows(rows: ExportRow[]): ComboData[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    month: strCol ? String(row[strCol] ?? '') : '',
    revenue: Number(row[numCols[0]] ?? 0),
    growthRate: Number(row[numCols[1]] ?? 0),

  } as ComboData));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : comboData;
  return {
    comboData: data,
    xDomain: data.map(getMonth),
    revenueDomain: padDomainFromZero(Math.max(...data.map(getRevenue)), 0.1),
    growthDomain: padDomain(
      Math.min(...data.map(getGrowthRate)),
      Math.max(...data.map(getGrowthRate)),
      0.15,
    ),
  };
}
