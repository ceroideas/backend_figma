import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns, findColumn } from '@core/data';

export interface BenchmarkMetric {
  metric: string;
  yourValue: number;
  p25: number;
  median: number;
  p75: number;
  unit: string;
}

/** Datum alias for audit compliance */
export interface BenchmarkingChartDatum extends BenchmarkMetric {}

export const benchmarkData: BenchmarkMetric[] = [
  { metric: 'Revenue Growth',       yourValue: 18.2, p25: 8.5,  median: 12.0, p75: 20.5, unit: '%' },
  { metric: 'EBITDA Margin',        yourValue: 24.1, p25: 15.0, median: 19.5, p75: 26.0, unit: '%' },
  { metric: 'ROIC',                 yourValue: 11.8, p25: 7.0,  median: 10.5, p75: 14.0, unit: '%' },
  { metric: 'FCF Yield',            yourValue: 6.2,  p25: 3.0,  median: 5.5,  p75: 8.0,  unit: '%' },
  { metric: 'Net Debt/EBITDA',      yourValue: 1.8,  p25: 1.0,  median: 2.2,  p75: 3.5,  unit: 'x' },
  { metric: 'Employee Productivity', yourValue: 320,  p25: 200, median: 280,  p75: 380,  unit: 'K' },
];

/** Global min/max for the horizontal scale per metric */
export function getMetricDomain(d: BenchmarkMetric): [number, number] {
  const allValues = [d.yourValue, d.p25, d.median, d.p75];
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const pad = (max - min) * 0.25;
  return [Math.max(0, min - pad), max + pad];
}

export function toExportRows(): ExportRow[] {
  return benchmarkData.map((d) => ({
    Metric: d.metric,
    'Your Value': d.yourValue,
    'Peer 25th': d.p25,
    'Peer Median': d.median,
    'Peer 75th': d.p75,
    Unit: d.unit,
  }));
}

export function fromExportRows(rows: ExportRow[]): BenchmarkMetric[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['metric']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  const unitKey = findStringColumn(rows, ['unit']);
  return rows.map(row => ({
    metric: String(row[labelKey] ?? ''),
    yourValue: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    p25: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    median: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    p75: Number(row[numCols[3] ?? ''] ?? 0) || 0,
    unit: unitKey ? String(row[unitKey] ?? '') : '',
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : benchmarkData;
  return {
    benchmarkData: data,
  };
}
