import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface GroupedBarDatum {
  region: string;
  actual: number;
  budget: number;
  forecast: number;
}

export const groupedBarData: GroupedBarDatum[] = [
  { region: 'North America', actual: 4200, budget: 4000, forecast: 4500 },
  { region: 'Europe', actual: 3800, budget: 3600, forecast: 4000 },
  { region: 'Asia Pacific', actual: 5100, budget: 4800, forecast: 5500 },
  { region: 'Latin America', actual: 2400, budget: 2600, forecast: 2800 },
  { region: 'Middle East', actual: 1900, budget: 2000, forecast: 2200 },
  { region: 'Africa', actual: 1600, budget: 1800, forecast: 2000 },
];

export const getRegion = (d: GroupedBarDatum) => d.region;
export const getActual = (d: GroupedBarDatum) => d.actual;
export const getBudget = (d: GroupedBarDatum) => d.budget;
export const getForecast = (d: GroupedBarDatum) => d.forecast;

export const regionDomain = groupedBarData.map(getRegion);
export const seriesKeys = ['actual', 'budget', 'forecast'] as const;
export const seriesLabels = { actual: 'Actual', budget: 'Budget', forecast: 'Forecast' };

const allValues = groupedBarData.flatMap((d) => [d.actual, d.budget, d.forecast]);
export const valueDomain = padDomainFromZero(Math.max(...allValues), 0.15);

export function toExportRows(): ExportRow[] {
  return groupedBarData.map((d) => ({
    Region: d.region,
    Actual: d.actual,
    Budget: d.budget,
    Forecast: d.forecast,
  }));
}

export function fromExportRows(rows: ExportRow[]): GroupedBarDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['region', 'name', 'label', 'category', 'area']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    region: String(row[labelKey] ?? ''),
    actual: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    budget: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    forecast: Number(row[numCols[2] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : groupedBarData;
  const allValues = data.flatMap((d) => [d.actual, d.budget, d.forecast]);
  return {
    groupedBarData: data,
    regionDomain: data.map(getRegion),
    valueDomain: padDomainFromZero(Math.max(...allValues), 0.15),
  };
}
