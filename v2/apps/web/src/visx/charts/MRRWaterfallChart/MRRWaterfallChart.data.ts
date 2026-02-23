import type { ExportRow } from '@core/types';
import { padDomain } from '@core/utils/domainPad';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface MRRWaterfallDatum {
  label: string;
  value: number;
  isTotal?: boolean;
}

export interface ProcessedMRRDatum extends MRRWaterfallDatum {
  start: number;
  end: number;
  growthPct: number;
}

const rawData: MRRWaterfallDatum[] = [
  { label: 'Starting MRR', value: 520000, isTotal: true },
  { label: 'New Business', value: 48000 },
  { label: 'Expansion', value: 32000 },
  { label: 'Reactivation', value: 11000 },
  { label: 'Contraction', value: -15000 },
  { label: 'Churn', value: -24000 },
  { label: 'Ending MRR', value: 572000, isTotal: true },
];

function computeProcessedData(data: MRRWaterfallDatum[]): ProcessedMRRDatum[] {
  let cumulative = 0;
  const startingMRR = data[0].value;

  return data.map((d) => {
    if (d.isTotal) {
      const start = 0;
      const end = d.value;
      cumulative = d.value;
      const growthPct = d.label === 'Ending MRR'
        ? ((d.value - startingMRR) / startingMRR) * 100
        : 0;
      return { ...d, start, end, growthPct: Math.round(growthPct * 10) / 10 };
    }

    const start = cumulative;
    const end = cumulative + d.value;
    const growthPct = (d.value / startingMRR) * 100;
    cumulative = end;
    return { ...d, start, end, growthPct: Math.round(growthPct * 10) / 10 };
  });
}

export const mrrData: MRRWaterfallDatum[] = rawData;
export const processedData: ProcessedMRRDatum[] = computeProcessedData(rawData);

export const xDomain = processedData.map((d) => d.label);

const allValues = processedData.flatMap((d) => [d.start, d.end]);
export const yDomain = padDomain(0, Math.max(...allValues), 0.08);

function fmtCurrency(v: number): string {
  return '$' + Math.abs(v).toLocaleString('en-US');
}

function fmtK(v: number): string {
  const abs = Math.abs(v);
  const formatted = abs >= 1000 ? `$${Math.round(abs / 1000)}K` : `$${abs}`;
  if (v > 0) return `+${formatted}`;
  if (v < 0) return `-$${Math.round(Math.abs(v) / 1000)}K`;
  return formatted;
}

function classify(d: MRRWaterfallDatum): string {
  if (d.isTotal) return 'Total';
  return d.value >= 0 ? 'Growth' : 'Decline';
}

export function toExportRows(): ExportRow[] {
  return processedData.map((d, i) => ({
    '#': i + 1,
    Category: d.label,
    Type: classify(d),
    Amount: fmtCurrency(d.value),
    'Growth %': d.isTotal && d.label === 'Starting MRR' ? '' : `${d.growthPct > 0 ? '+' : ''}${d.growthPct}%`,
    Cumulative: fmtCurrency(d.end),
  }));
}

export { fmtK };

export function fromExportRows(rows: ExportRow[]): MRRWaterfallDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['label', 'name', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    label: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,
    isTotal: false,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const raw = extRows ? fromExportRows(extRows) : rawData;
  const data = computeProcessedData(raw);
  // Autofit: compute Y domain from actual bar positions, not from 0
  const barEdges = data.flatMap((d) => [d.start, d.end]);
  const nonZeroEdges = barEdges.filter((v) => v !== 0);
  const minY = nonZeroEdges.length > 0 ? Math.min(...nonZeroEdges) : 0;
  const maxY = Math.max(...barEdges);
  return {
    processedData: data,
    xDomain: data.map((d) => d.label),
    yDomain: padDomain(minY, maxY, 0.1),
  };
}
