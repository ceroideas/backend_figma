import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface SparklinePoint {
  month: number;
  value: number;
}

export interface KPIDatum {
  name: string;
  data: SparklinePoint[];
}

export const kpiData: KPIDatum[] = [
  {
    name: 'Revenue',
    data: [
      { month: 1, value: 45000 },
      { month: 2, value: 48000 },
      { month: 3, value: 46500 },
      { month: 4, value: 52000 },
      { month: 5, value: 55000 },
      { month: 6, value: 58000 },
      { month: 7, value: 57000 },
      { month: 8, value: 62000 },
      { month: 9, value: 65000 },
      { month: 10, value: 68000 },
      { month: 11, value: 70000 },
      { month: 12, value: 72000 },
    ],
  },
  {
    name: 'Users',
    data: [
      { month: 1, value: 12000 },
      { month: 2, value: 13500 },
      { month: 3, value: 14200 },
      { month: 4, value: 15800 },
      { month: 5, value: 16500 },
      { month: 6, value: 17200 },
      { month: 7, value: 18000 },
      { month: 8, value: 19500 },
      { month: 9, value: 20800 },
      { month: 10, value: 21500 },
      { month: 11, value: 22000 },
      { month: 12, value: 23500 },
    ],
  },
  {
    name: 'Conversion',
    data: [
      { month: 1, value: 3.2 },
      { month: 2, value: 3.5 },
      { month: 3, value: 3.4 },
      { month: 4, value: 3.8 },
      { month: 5, value: 4.1 },
      { month: 6, value: 4.3 },
      { month: 7, value: 4.2 },
      { month: 8, value: 4.5 },
      { month: 9, value: 4.7 },
      { month: 10, value: 4.9 },
      { month: 11, value: 5.0 },
      { month: 12, value: 5.2 },
    ],
  },
  {
    name: 'Churn',
    data: [
      { month: 1, value: 5.2 },
      { month: 2, value: 4.9 },
      { month: 3, value: 4.7 },
      { month: 4, value: 4.5 },
      { month: 5, value: 4.2 },
      { month: 6, value: 4.0 },
      { month: 7, value: 3.9 },
      { month: 8, value: 3.7 },
      { month: 9, value: 3.5 },
      { month: 10, value: 3.3 },
      { month: 11, value: 3.2 },
      { month: 12, value: 3.0 },
    ],
  },
  {
    name: 'NPS',
    data: [
      { month: 1, value: 42 },
      { month: 2, value: 45 },
      { month: 3, value: 47 },
      { month: 4, value: 48 },
      { month: 5, value: 50 },
      { month: 6, value: 52 },
      { month: 7, value: 53 },
      { month: 8, value: 55 },
      { month: 9, value: 56 },
      { month: 10, value: 58 },
      { month: 11, value: 60 },
      { month: 12, value: 62 },
    ],
  },
  {
    name: 'MRR',
    data: [
      { month: 1, value: 125000 },
      { month: 2, value: 132000 },
      { month: 3, value: 138000 },
      { month: 4, value: 145000 },
      { month: 5, value: 152000 },
      { month: 6, value: 158000 },
      { month: 7, value: 162000 },
      { month: 8, value: 168000 },
      { month: 9, value: 175000 },
      { month: 10, value: 182000 },
      { month: 11, value: 188000 },
      { month: 12, value: 195000 },
    ],
  },
];

export const getMonth = (d: SparklinePoint) => d.month;
export const getValue = (d: SparklinePoint) => d.value;

// Calculate trend direction (up or down)
export function getTrendDirection(kpi: KPIDatum): 'up' | 'down' {
  const data = kpi.data;
  if (data.length < 2) return 'up';
  const firstValue = getValue(data[0]);
  const lastValue = getValue(data[data.length - 1]);
  return lastValue >= firstValue ? 'up' : 'down';
}

export function getCurrentValue(kpi: KPIDatum): number {
  if (kpi.data.length === 0) return 0;
  return getValue(kpi.data[kpi.data.length - 1]);
}

export function formatValue(name: string, value: number): string {
  switch (name) {
    case 'Revenue':
    case 'MRR':
      return `$${(value / 1000).toFixed(0)}k`;
    case 'Users':
      return value.toLocaleString();
    case 'Conversion':
    case 'Churn':
      return `${value.toFixed(1)}%`;
    case 'NPS':
      return value.toFixed(0);
    default:
      return value.toString();
  }
}

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  const maxLength = Math.max(...kpiData.map((kpi) => kpi.data.length));

  for (let i = 0; i < maxLength; i++) {
    const row: ExportRow = { Month: i + 1 };
    for (const kpi of kpiData) {
      if (i < kpi.data.length) {
        row[kpi.name] = kpi.data[i].value;
      }
    }
    rows.push(row);
  }

  return rows;
}

export function fromExportRows(rows: ExportRow[]): SparklinePoint[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({

    month: Number(row[numCols[0]] ?? 0),
    value: Number(row[numCols[1]] ?? 0),

  } as SparklinePoint));
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows && extRows.length) {
    // Wide-format: first column is month/index, remaining are KPI series.
    // Use fromExportRows per-series to recompute derived data.
    const keys = Object.keys(extRows[0]);
    const monthKey = keys[0];
    const kpiKeys = keys.slice(1);
    const resolved: KPIDatum[] = kpiKeys.map((key) => {
      const extPerSeries = extRows.map((row) => ({ [monthKey]: row[monthKey], [key]: row[key] }));
      return { name: key, data: fromExportRows(extPerSeries) };
    });
    return { kpiData: resolved };
  }
  return { kpiData };
}
