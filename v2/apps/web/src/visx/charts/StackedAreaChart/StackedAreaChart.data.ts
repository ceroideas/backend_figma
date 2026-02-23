import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { analyzeRows, generateDates } from '@core/data';

export interface StackedAreaDatum {
  date: Date;
  label: string;
  [key: string]: Date | string | number; // dynamic series columns
}

const rawData = [
  { month: '2025-01', direct: 12000, organic: 18000, social: 8000, referral: 5000 },
  { month: '2025-02', direct: 13500, organic: 19500, social: 8500, referral: 5500 },
  { month: '2025-03', direct: 14200, organic: 21000, social: 9200, referral: 6000 },
  { month: '2025-04', direct: 15000, organic: 22500, social: 10000, referral: 6500 },
  { month: '2025-05', direct: 16500, organic: 24000, social: 11000, referral: 7000 },
  { month: '2025-06', direct: 18000, organic: 26000, social: 12500, referral: 7500 },
  { month: '2025-07', direct: 19500, organic: 28000, social: 13500, referral: 8000 },
  { month: '2025-08', direct: 21000, organic: 30000, social: 14000, referral: 8500 },
  { month: '2025-09', direct: 22500, organic: 32000, social: 15000, referral: 9000 },
  { month: '2025-10', direct: 24000, organic: 34000, social: 16000, referral: 9500 },
  { month: '2025-11', direct: 25500, organic: 36000, social: 17000, referral: 10000 },
  { month: '2025-12', direct: 27000, organic: 38000, social: 18000, referral: 10500 },
];

export const stackedAreaData: StackedAreaDatum[] = rawData.map((d) => ({
  date: new Date(d.month + '-01'),
  direct: d.direct,
  organic: d.organic,
  social: d.social,
  referral: d.referral,
  label: d.month,
}));

export const keys: string[] = ['direct', 'organic', 'social', 'referral'];
export type SourceKey = string;

export const getX = (d: StackedAreaDatum) => d.date;

export const xDomain = [stackedAreaData[0].date, stackedAreaData[stackedAreaData.length - 1].date] as [Date, Date];
export const yDomain = padDomainFromZero(
  Math.max(...stackedAreaData.map(d => keys.reduce((sum, k) => sum + (Number(d[k]) || 0), 0))),
  0.05,
);

export function toExportRows(): ExportRow[] {
  return rawData.map((d) => ({
    Month: d.month,
    Direct: d.direct,
    Organic: d.organic,
    Social: d.social,
    Referral: d.referral,
    Total: d.direct + d.organic + d.social + d.referral,
  }));
}

export function fromExportRows(rows: ExportRow[]): { data: StackedAreaDatum[]; keys: string[] } {
  if (!rows.length) return { data: [], keys: [] };
  const schema = analyzeRows(rows);
  if (schema.numericCols.length === 0) return { data: [], keys: [] };

  // Parse dates or generate sequential ones
  const dates = schema.dateCol
    ? schema.dates.map((d, i) => d ?? generateDates(1, 2024 + i)[0])
    : generateDates(rows.length);

  // All numeric columns become series keys
  const seriesKeys = schema.numericCols;

  const data: StackedAreaDatum[] = rows
    .map((row, i) => {
      const datum: StackedAreaDatum = {
        date: dates[i],
        label: schema.dateCol ? String(row[schema.dateCol]) : (schema.labelCol ? String(row[schema.labelCol]) : `Item ${i + 1}`),
      };
      for (const k of seriesKeys) {
        datum[k] = Number(row[k] ?? 0) || 0;
      }
      return datum;
    })
    .filter(d => !isNaN(d.date.getTime()))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  return { data, keys: seriesKeys };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const parsed = fromExportRows(extRows);
    if (!parsed.data.length) return { stackedAreaData, keys, xDomain, yDomain };
    const dynamicKeys = parsed.keys;
    const data = parsed.data;
    return {
      stackedAreaData: data,
      keys: dynamicKeys,
      xDomain: [data[0].date, data[data.length - 1].date] as [Date, Date],
      yDomain: padDomainFromZero(
        Math.max(...data.map(d => dynamicKeys.reduce((sum, k) => sum + (Number(d[k]) || 0), 0))),
        0.05,
      ),
    };
  }
  return { stackedAreaData, keys, xDomain, yDomain };
}
