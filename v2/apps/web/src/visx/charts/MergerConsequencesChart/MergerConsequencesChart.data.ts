import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface MergerConsequencesDatum {
  metric: string;
  acquirerStandalone: number;
  proForma: number;
  unit: string;
}


export const mergerData: MergerConsequencesDatum[] = [
  { metric: 'Revenue',          acquirerStandalone: 12.4, proForma: 18.7, unit: '$B' },
  { metric: 'EBITDA',           acquirerStandalone: 3.1,  proForma: 4.8,  unit: '$B' },
  { metric: 'EPS',              acquirerStandalone: 3.25, proForma: 3.55, unit: '$' },
  { metric: 'Net Debt/EBITDA',  acquirerStandalone: 1.8,  proForma: 2.9,  unit: 'x' },
  { metric: 'ROE',              acquirerStandalone: 18.5, proForma: 16.2, unit: '%' },
  { metric: 'Div. Per Share',   acquirerStandalone: 1.20, proForma: 1.10, unit: '$' },
];

export const getMetric = (d: MergerConsequencesDatum) => d.metric;
export const getAcquirer = (d: MergerConsequencesDatum) => d.acquirerStandalone;
export const getProForma = (d: MergerConsequencesDatum) => d.proForma;
export const getUnit = (d: MergerConsequencesDatum) => d.unit;

export const metricDomain = mergerData.map(getMetric);
export const seriesKeys = ['acquirerStandalone', 'proForma'] as const;
export const seriesLabels: Record<string, string> = {
  acquirerStandalone: 'Acquirer Standalone',
  proForma: 'Pro Forma',
};

export function getPercentChange(d: MergerConsequencesDatum): number {
  if (d.acquirerStandalone === 0) return 0;
  return ((d.proForma - d.acquirerStandalone) / d.acquirerStandalone) * 100;
}

export function formatMetricValue(value: number, unit: string): string {
  if (unit === '$B') return `$${value.toFixed(1)}B`;
  if (unit === '$') return `$${value.toFixed(2)}`;
  if (unit === '%') return `${value.toFixed(1)}%`;
  if (unit === 'x') return `${value.toFixed(1)}x`;
  return `${value}`;
}

const allValues = mergerData.flatMap((d) => [d.acquirerStandalone, d.proForma]);
export const maxValue = Math.max(...allValues);

export function toExportRows(): ExportRow[] {
  return mergerData.map((d) => ({
    Metric: d.metric,
    'Acquirer Standalone': d.acquirerStandalone,
    'Pro Forma': d.proForma,
    Unit: d.unit,
    'Change (%)': `${getPercentChange(d) >= 0 ? '+' : ''}${getPercentChange(d).toFixed(1)}%`,
  }));
}

export function fromExportRows(rows: ExportRow[]): MergerConsequencesDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['metric', 'name', 'indicator', 'measure', 'kpi', 'item', 'label']);
  const acquirerKey = findNumericColumn(rows, [
    'acquirerstandalone', 'acquirer standalone', 'standalone', 'acquirer', 'before', 'pre-deal',
    'predeal', 'current', 'base', 'pre',
  ]);
  const proFormaKey = findNumericColumn(rows, [
    'proforma', 'pro forma', 'pro-forma', 'combined', 'after', 'post-deal', 'postdeal',
    'merged', 'post', 'target',
  ]);
  const unitKey = findStringColumn(rows, ['unit', 'units', 'format', 'suffix', 'currency']);
  if (!labelKey) return [];
  return rows.map((row) => ({
    metric: String(row[labelKey] ?? ''),
    acquirerStandalone: acquirerKey ? (Number(row[acquirerKey]) || 0) : 0,
    proForma: proFormaKey ? (Number(row[proFormaKey]) || 0) : 0,
    unit: unitKey ? String(row[unitKey] ?? '') : '',
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : mergerData;
  const allVals = data.flatMap((d) => [d.acquirerStandalone, d.proForma]);
  return {
    mergerData: data,
    metricDomain: data.map(getMetric),
    maxValue: Math.max(...allVals),
  };
}
