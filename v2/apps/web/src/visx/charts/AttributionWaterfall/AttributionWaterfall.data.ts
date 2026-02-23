import type { ExportRow } from '@core/types';
import { padDomain } from '@core/utils/domainPad';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface AttributionDatum {
  channel: string;
  value: number;
  isTotal?: boolean;
}

export interface ProcessedAttributionDatum extends AttributionDatum {
  start: number;
  end: number;
}

export const getChannel = (d: AttributionDatum) => d.channel;
export const getValue = (d: AttributionDatum) => d.value;
export const getIsTotal = (d: AttributionDatum) => d.isTotal;

const rawData: AttributionDatum[] = [
  { channel: 'Baseline',       value: 200,  isTotal: true },
  { channel: 'Organic Search', value: 480 },
  { channel: 'Paid Social',    value: 350 },
  { channel: 'Email',          value: 290 },
  { channel: 'Referral',       value: 180 },
  { channel: 'Direct',         value: 420 },
  { channel: 'Display Ads',    value: 150 },
  { channel: 'Cannibalization',value: -120 },
  { channel: 'Total',          value: 1950, isTotal: true },
];

function computeProcessedData(data: AttributionDatum[]): ProcessedAttributionDatum[] {
  let cumulative = 0;
  return data.map(d => {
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

export const attributionData: AttributionDatum[] = rawData;
export const processedData: ProcessedAttributionDatum[] = computeProcessedData(rawData);

export const xDomain = processedData.map(d => d.channel);
const allValues = processedData.flatMap(d => [d.start, d.end]);
export const yDomain = padDomain(0, Math.max(...allValues), 0.08);

export function toExportRows(): ExportRow[] {
  return rawData.map(d => ({
    Channel: d.channel,
    Value: d.value,
    'Is Total': d.isTotal ? 'yes' : 'no',
  }));
}

const TOTAL_LABELS = ['baseline', 'total', 'net', 'sum', 'grand total'];

export function fromExportRows(rows: ExportRow[]): AttributionDatum[] {
  if (!rows.length) return [];
  const channelKey = findStringColumn(rows, ['channel', 'Channel', 'source', 'medium', 'campaign']);
  const valueKey = findNumericColumn(rows, ['value', 'Value', 'conversions', 'attributed']);
  if (!channelKey || !valueKey) return [];

  const totalKey = (() => {
    const keys = Object.keys(rows[0]);
    for (const k of keys) {
      const kl = k.toLowerCase();
      if (kl === 'istotal' || kl === 'is_total' || kl === 'is total' || kl === 'type') return k;
    }
    return null;
  })();

  return rows.map((row, i) => {
    const channel = String(row[channelKey] ?? '');
    const value = Number(row[valueKey] ?? 0) || 0;
    let isTotal = false;
    if (totalKey) {
      const tv = String(row[totalKey] ?? '').toLowerCase();
      isTotal = tv === 'yes' || tv === 'true' || tv === '1' || tv === 'total';
    } else {
      const ll = channel.toLowerCase();
      isTotal = TOTAL_LABELS.some(t => ll.includes(t));
      if (!isTotal && rows.length >= 3 && (i === 0 || i === rows.length - 1)) {
        const middleValues = rows.slice(1, -1).map(r => Math.abs(Number(r[valueKey] ?? 0)));
        const maxMiddle = Math.max(...middleValues);
        if (Math.abs(value) > maxMiddle * 1.5 && maxMiddle > 0) isTotal = true;
      }
    }
    return { channel, value, isTotal };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const raw = extRows ? fromExportRows(extRows) : rawData;
  if (!raw.length) return { processedData, xDomain, yDomain };
  const data = computeProcessedData(raw);
  const allVals = data.flatMap(d => [d.start, d.end]);
  return {
    processedData: data,
    xDomain: data.map(d => d.channel),
    yDomain: padDomain(0, Math.max(...allVals), 0.08),
  };
}
