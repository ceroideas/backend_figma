import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface SynergyDatum {
  label: string;
  value: number;
  isTotal?: boolean;
  npv?: number;
  type: 'standalone' | 'synergy' | 'cost' | 'combined';
}

export interface ProcessedSynergyDatum extends SynergyDatum {
  start: number;
  end: number;
}

const rawData: SynergyDatum[] = [
  { label: 'Acquirer EV', value: 18500, isTotal: true, type: 'standalone' },
  { label: 'Target EV', value: 4200, type: 'standalone' },
  { label: 'Cost Synergies', value: 1800, npv: 1650, type: 'synergy' },
  { label: 'Revenue Synergies', value: 1200, npv: 980, type: 'synergy' },
  { label: 'Integration Costs', value: -650, type: 'cost' },
  { label: 'Premium Paid', value: -1050, type: 'cost' },
  { label: 'Combined EV', value: 24000, isTotal: true, type: 'combined' },
];

function computeProcessed(data: SynergyDatum[]): ProcessedSynergyDatum[] {
  let cumulative = 0;
  return data.map((d) => {
    if (d.isTotal) {
      const start = 0;
      const end = d.value;
      cumulative = d.value;
      return { ...d, start, end };
    }
    const start = cumulative;
    const end = cumulative + d.value;
    cumulative = end;
    return { ...d, start, end };
  });
}

export const synergyData: SynergyDatum[] = rawData;
export const processedData: ProcessedSynergyDatum[] = computeProcessed(rawData);

export const xDomain = processedData.map((d) => d.label);

const allValues = processedData.flatMap((d) => [d.start, d.end]);
export const yDomain: [number, number] = [0, Math.max(...allValues) * 1.08];

export function toExportRows(): ExportRow[] {
  return processedData.map((d, i) => ({
    '#': i + 1,
    Item: d.label,
    Type: d.type,
    'Value ($M)': d.value,
    'Start ($M)': d.start,
    'End ($M)': d.end,
    ...(d.npv != null ? { 'NPV ($M)': d.npv } : {}),
  }));
}

export function fromExportRows(rows: ExportRow[]): SynergyDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    label: strCol ? String(row[strCol] ?? '') : '',
    value: Number(row[numCols[0]] ?? 0),
    npv: Number(row[numCols[1]] ?? 0),
    isTotal: false,
    type: '' as any,
  } as SynergyDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const raw = extRows ? fromExportRows(extRows) : rawData;
  const data = computeProcessed(raw);
  const vals = data.flatMap((d) => [d.start, d.end]);
  return {
    processedData: data,
    xDomain: data.map((d) => d.label),
    yDomain: [0, Math.max(...vals) * 1.08] as [number, number],
  };
}
