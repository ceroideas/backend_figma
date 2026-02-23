import datasets from '../../core/data/datasets.json';
import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findStringColumn, findNumericColumn, isDateColumn } from '@core/data';

export interface BrushDatum {
  date: Date;
  value: number;
  label: string;
}

export interface BrushChartDatum extends BrushDatum {}

const raw = datasets.timeSeries.monthly;

// Generate 36 months of data by extending the 12-month dataset
// Simulate 3 years of growth with seasonal variation
const extended: { date: string; value: number }[] = [];
for (let yearOffset = 0; yearOffset < 3; yearOffset++) {
  raw.forEach((d, i) => {
    const year = 2022 + yearOffset;
    const month = String(i + 1).padStart(2, '0');
    const growthFactor = 1 + yearOffset * 0.35;
    const seasonal = 1 + Math.sin((i / 11) * Math.PI) * 0.08;
    const jitter = 0.95 + Math.random() * 0.1;
    extended.push({
      date: `${year}-${month}`,
      value: Math.round(d.revenue * growthFactor * seasonal * jitter),
    });
  });
}

export const brushData: BrushDatum[] = extended.map((d) => ({
  date: new Date(d.date + '-01'),
  value: d.value,
  label: d.date,
}));

export const getX = (d: BrushDatum) => d.date;
export const getY = (d: BrushDatum) => d.value;

export const xDomain = [brushData[0].date, brushData[brushData.length - 1].date] as [Date, Date];
export const yDomain = padDomainFromZero(Math.max(...brushData.map(getY)), 0.1);

export function toExportRows(): ExportRow[] {
  return extended.map((d) => ({
    Date: d.date,
    Revenue: d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): BrushDatum[] {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  const dateKey = keys.find(k => isDateColumn(rows, k)) ?? findStringColumn(rows, ['date', 'month', 'period', 'time', 'year']);
  const valueKey = findNumericColumn(rows, ['revenue', 'value', 'amount', 'sales', 'total', 'count', 'score']);
  if (!dateKey || !valueKey) return [];
  return rows
    .map(row => {
      const raw = String(row[dateKey] ?? '');
      const d = new Date(raw.length <= 7 ? raw + '-01' : raw);
      return {
        date: d,
        value: Number(row[valueKey] ?? 0) || 0,
        label: raw,
      };
    })
    .filter(d => !isNaN(d.date.getTime()))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : brushData;
  return {
    brushData: data,
    xDomain: [data[0].date, data[data.length - 1].date] as [Date, Date],
    yDomain: padDomainFromZero(Math.max(...data.map(getY)), 0.1),
  };
}
