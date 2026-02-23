import datasets from '../../core/data/datasets.json';
import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findNumericColumn, findDateColumn, findStringColumn, parseDate, generateDates } from '@core/data';

export interface AreaDatum {
  date: Date;
  value: number;
  label: string;
}

const raw = datasets.timeSeries.monthly;

export const areaData: AreaDatum[] = raw.map((d) => ({
  date: new Date(d.date + '-01'),
  value: d.revenue,
  label: d.date,
}));

export const getX = (d: AreaDatum) => d.date;
export const getY = (d: AreaDatum) => d.value;

export const xDomain = [areaData[0].date, areaData[areaData.length - 1].date] as [Date, Date];
export const yDomain = padDomainFromZero(Math.max(...areaData.map(getY)), 0.1);

export function toExportRows(): ExportRow[] {
  return raw.map((d) => ({
    Date: d.date,
    Revenue: d.revenue,
  }));
}

export function fromExportRows(rows: ExportRow[]): AreaDatum[] {
  if (!rows.length) return [];
  const dateKey = findDateColumn(rows, ['date', 'month', 'period', 'time', 'year']);
  const valueKey = findNumericColumn(rows, ['value', 'revenue', 'amount', 'count', 'total', 'score', 'size']);
  if (!valueKey) return [];

  // If we have a date column, parse dates properly
  if (dateKey) {
    return rows
      .map(row => {
        const rawDate = String(row[dateKey] ?? '');
        const date = parseDate(rawDate);
        return date ? {
          date,
          value: Number(row[valueKey] ?? 0) || 0,
          label: rawDate,
        } : null;
      })
      .filter((d): d is AreaDatum => d !== null)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  // No date column — use label column + generate sequential dates
  const labelKey = findStringColumn(rows, ['label', 'name', 'category', 'item', 'title']);
  const dates = generateDates(rows.length);
  return rows.map((row, i) => ({
    date: dates[i],
    value: Number(row[valueKey] ?? 0) || 0,
    label: labelKey ? String(row[labelKey] ?? '') : `Item ${i + 1}`,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : areaData;
  if (!data.length) return { areaData, xDomain, yDomain };
  return {
    areaData: data,
    xDomain: [data[0].date, data[data.length - 1].date] as [Date, Date],
    yDomain: padDomainFromZero(Math.max(...data.map(getY)), 0.1),
  };
}
