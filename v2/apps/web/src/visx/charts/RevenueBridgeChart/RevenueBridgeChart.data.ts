import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface BridgeDatum {
  label: string;
  value: number;
  isTotal?: boolean;
}

export interface ProcessedBridgeDatum extends BridgeDatum {
  start: number;
  end: number;
  pctContribution: number;
}

const rawData: BridgeDatum[] = [
  { label: 'Prior Year Revenue', value: 850, isTotal: true },
  { label: 'Price Effect', value: 45 },
  { label: 'Volume Effect', value: 62 },
  { label: 'Mix Effect', value: -18 },
  { label: 'FX Impact', value: -32 },
  { label: 'New Products', value: 55 },
  { label: 'Discontinued', value: -27 },
  { label: 'Current Year Revenue', value: 935, isTotal: true },
];

function computeProcessedData(data: BridgeDatum[]): ProcessedBridgeDatum[] {
  const priorRevenue = data[0].value;
  const totalChange = (data[data.length - 1].value) - priorRevenue;
  let cumulative = 0;

  return data.map((d) => {
    if (d.isTotal) {
      const start = 0;
      const end = d.value;
      cumulative = d.value;
      return { ...d, start, end, pctContribution: 0 };
    }

    const start = cumulative;
    const end = cumulative + d.value;
    cumulative = end;
    const pctContribution = totalChange !== 0 ? (d.value / totalChange) * 100 : 0;
    return { ...d, start, end, pctContribution };
  });
}

export const bridgeData: BridgeDatum[] = rawData;
export const processedData: ProcessedBridgeDatum[] = computeProcessedData(rawData);

export const xDomain = processedData.map((d) => d.label);

const allValues = processedData.flatMap((d) => [d.start, d.end]);
export const yDomain: [number, number] = [0, Math.max(...allValues) * 1.08];

function fmtDollar(v: number): string {
  return '$' + Math.abs(v).toLocaleString('en-US') + 'M';
}

function fmtSignedDollar(v: number): string {
  const prefix = v > 0 ? '+$' : v < 0 ? '-$' : '$';
  return prefix + Math.abs(v).toLocaleString('en-US') + 'M';
}

function fmtPct(v: number): string {
  const prefix = v > 0 ? '+' : '';
  return prefix + v.toFixed(1) + '%';
}

export function toExportRows(): ExportRow[] {
  return processedData.map((d, i) => {
    if (d.isTotal) {
      return {
        '#': i + 1,
        Component: d.label,
        Type: 'Total',
        Value: fmtDollar(d.value),
        Change: '\u2014',
        '% Contribution': '\u2014',
      };
    }
    return {
      '#': i + 1,
      Component: d.label,
      Type: d.value >= 0 ? 'Increase' : 'Decrease',
      Value: fmtSignedDollar(d.value),
      Change: fmtSignedDollar(d.value),
      '% Contribution': fmtPct(d.pctContribution),
    };
  });
}

export function fromExportRows(rows: ExportRow[]): BridgeDatum[] {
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
  const vals = data.flatMap((d) => [d.start, d.end]);
  return {
    processedData: data,
    xDomain: data.map((d) => d.label),
    yDomain: [0, Math.max(...vals) * 1.08] as [number, number],
  };
}
