import datasets from '../../core/data/datasets.json';
import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findDateColumn, findStringColumn, findNumericColumn, numericColumns, parseDate, generateDates } from '@core/data';

export interface LineDatum {
  date: Date;
  value: number;
  series: string;
}

export type SeriesKey = 'revenue' | 'costs' | 'profit';

export const seriesKeys: SeriesKey[] = ['revenue', 'costs', 'profit'];

const raw = datasets.timeSeries.monthly;

export const lineData: LineDatum[] = raw.flatMap((d) =>
  seriesKeys.map((key) => ({
    date: new Date(d.date + '-01'),
    value: d[key],
    series: key,
  })),
);

export const seriesData: Record<SeriesKey, LineDatum[]> = {
  revenue: lineData.filter((d) => d.series === 'revenue'),
  costs: lineData.filter((d) => d.series === 'costs'),
  profit: lineData.filter((d) => d.series === 'profit'),
};

export const getX = (d: LineDatum) => d.date;
export const getY = (d: LineDatum) => d.value;

const allDates = seriesData.revenue.map(getX);
const allValues = lineData.map(getY);

export const xDomain = [allDates[0], allDates[allDates.length - 1]] as [Date, Date];
export const yDomain = padDomainFromZero(Math.max(...allValues), 0.1);

export function toExportRows(): ExportRow[] {
  return raw.map((d) => ({
    Date: d.date,
    Revenue: d.revenue,
    Costs: d.costs,
    Profit: d.profit,
  }));
}

export function fromExportRows(rows: ExportRow[]): { lineData: LineDatum[], seriesKeys: SeriesKey[], seriesData: Record<string, LineDatum[]> } {
  if (!rows.length) return { lineData: [], seriesKeys: [] as SeriesKey[], seriesData: {} };

  // Find the date/label column and all numeric (series) columns
  const dateKey = findDateColumn(rows);
  const labelKey = !dateKey ? findStringColumn(rows) : null;
  const timeKey = dateKey || labelKey;
  const numCols = numericColumns(rows).filter(k => k !== timeKey);

  // If only one numeric column and a label, treat as single series
  if (numCols.length === 0) {
    const singleVal = findNumericColumn(rows);
    if (singleVal) numCols.push(singleVal);
  }
  if (numCols.length === 0) return { lineData: [], seriesKeys: [] as SeriesKey[], seriesData: {} };

  const keys = numCols as SeriesKey[];

  // Parse dates — use actual date column, or generate sequential dates
  const parsedDates: Date[] = timeKey
    ? rows.map(row => {
        const raw = String(row[timeKey] ?? '');
        return parseDate(raw) ?? new Date(NaN);
      })
    : generateDates(rows.length);

  const allData: LineDatum[] = [];
  for (let i = 0; i < rows.length; i++) {
    const date = parsedDates[i];
    if (isNaN(date.getTime())) continue; // skip invalid dates
    for (const key of keys) {
      allData.push({
        date,
        value: Number(rows[i][key] ?? 0) || 0,
        series: key,
      });
    }
  }

  // Sort by date
  allData.sort((a, b) => a.date.getTime() - b.date.getTime());

  const grouped: Record<string, LineDatum[]> = {};
  for (const k of keys) grouped[k] = allData.filter(d => d.series === k);
  return { lineData: allData, seriesKeys: keys, seriesData: grouped };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const parsed = fromExportRows(extRows);
    if (!parsed.lineData.length) return { seriesKeys, lineData, seriesData, xDomain, yDomain };
    const allValues = parsed.lineData.map(getY);
    const allDates = parsed.seriesKeys.length > 0
      ? parsed.seriesData[parsed.seriesKeys[0]]?.map(getX) ?? []
      : [];
    return {
      seriesKeys: parsed.seriesKeys,
      lineData: parsed.lineData,
      seriesData: parsed.seriesData,
      xDomain: allDates.length >= 2 ? [allDates[0], allDates[allDates.length - 1]] as [Date, Date] : xDomain,
      yDomain: allValues.length ? padDomainFromZero(Math.max(...allValues), 0.1) : yDomain,
    };
  }
  return { seriesKeys, lineData, seriesData, xDomain, yDomain };
}
