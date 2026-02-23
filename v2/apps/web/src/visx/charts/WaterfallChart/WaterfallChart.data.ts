import type { ExportRow } from '@core/types';
import { padDomain } from '@core/utils/domainPad';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface WaterfallDatum {
  label: string;
  value: number;
  isTotal?: boolean;
}

export interface ProcessedWaterfallDatum extends WaterfallDatum {
  start: number;
  end: number;
}

const rawData: WaterfallDatum[] = [
  { label: 'Opening MRR', value: 245000, isTotal: true },
  { label: 'New Business', value: 38000 },
  { label: 'Expansion', value: 22000 },
  { label: 'Reactivation', value: 8500 },
  { label: 'Contraction', value: -12000 },
  { label: 'Churn', value: -18500 },
  { label: 'Closing MRR', value: 283000, isTotal: true },
];

function computeProcessedData(data: WaterfallDatum[]): ProcessedWaterfallDatum[] {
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

export const waterfallData: WaterfallDatum[] = rawData;
export const processedData: ProcessedWaterfallDatum[] = computeProcessedData(rawData);

export const xDomain = processedData.map((d) => d.label);

const allValues = processedData.flatMap((d) => [d.start, d.end]);
export const yDomain = padDomain(0, Math.max(...allValues), 0.08);

/* ── Formatting helpers ────────────────────────────────────── */

function fmtCurrency(v: number): string {
  return '$' + Math.abs(v).toLocaleString('en-US');
}

function fmtSignedCurrency(v: number): string {
  const prefix = v > 0 ? '+$' : v < 0 ? '-$' : '$';
  return prefix + Math.abs(v).toLocaleString('en-US');
}

function fmtPct(v: number): string {
  const prefix = v > 0 ? '+' : '';
  return prefix + v.toFixed(1) + '%';
}

function classify(d: WaterfallDatum): string {
  if (d.isTotal) return 'Total';
  return d.value >= 0 ? 'Growth' : 'Decline';
}

/* ── Detail rows (line items) ──────────────────────────────── */

export function toDetailRows(): ExportRow[] {
  let runningBefore = 0;

  return processedData.map((d, i) => {
    const category = classify(d);

    if (d.isTotal) {
      const row: ExportRow = {
        '#': i + 1,
        Name: d.label,
        Category: category,
        Before: '\u2014',
        After: fmtCurrency(d.value),
        Change: '\u2014',
        'Change %': '\u2014',
      };
      runningBefore = d.value;
      return row;
    }

    const before = runningBefore;
    const after = before + d.value;
    const pct = before !== 0 ? (d.value / before) * 100 : 0;

    const row: ExportRow = {
      '#': i + 1,
      Name: d.label,
      Category: category,
      Before: fmtCurrency(before),
      After: fmtCurrency(after),
      Change: fmtSignedCurrency(d.value),
      'Change %': fmtPct(pct),
    };
    runningBefore = after;
    return row;
  });
}

/* ── Pivot rows (category summary) ─────────────────────────── */

export function toPivotRows(): ExportRow[] {
  const openingValue = processedData[0].end;
  const closingValue = processedData[processedData.length - 1].end;

  let growthSum = 0;
  let declineSum = 0;

  for (const d of processedData) {
    if (d.isTotal) continue;
    if (d.value >= 0) growthSum += d.value;
    else declineSum += d.value;
  }

  const growthBefore = openingValue;
  const growthAfter = openingValue + growthSum;
  const declineBefore = growthAfter;
  const declineAfter = declineBefore + declineSum;

  const netChange = closingValue - openingValue;
  const netPct = openingValue !== 0 ? (netChange / openingValue) * 100 : 0;

  return [
    {
      Category: 'Growth',
      Before: fmtCurrency(growthBefore),
      After: fmtCurrency(growthAfter),
      'Net Change': fmtSignedCurrency(growthSum),
      'Change %': fmtPct(growthBefore !== 0 ? (growthSum / growthBefore) * 100 : 0),
    },
    {
      Category: 'Decline',
      Before: fmtCurrency(declineBefore),
      After: fmtCurrency(declineAfter),
      'Net Change': fmtSignedCurrency(declineSum),
      'Change %': fmtPct(declineBefore !== 0 ? (declineSum / declineBefore) * 100 : 0),
    },
    {
      Category: 'Net',
      Before: fmtCurrency(openingValue),
      After: fmtCurrency(closingValue),
      'Net Change': fmtSignedCurrency(netChange),
      'Change %': fmtPct(netPct),
    },
  ];
}

/* ── Export rows (raw data for round-tripping with AI/import) ─ */

export function toExportRows(): ExportRow[] {
  return rawData.map(d => ({
    label: d.label,
    value: d.value,
    isTotal: d.isTotal ? 'yes' : 'no',
  }));
}

const TOTAL_LABELS = ['opening', 'closing', 'total', 'start', 'end', 'beginning', 'final', 'net', 'balance'];

export function fromExportRows(rows: ExportRow[]): WaterfallDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['label', 'name', 'category', 'item', 'title', 'step']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'change', 'delta', 'impact']);
  if (!labelKey || !valueKey) return [];

  // Look for an isTotal column
  const totalKey = (() => {
    const keys = Object.keys(rows[0]);
    for (const k of keys) {
      const kl = k.toLowerCase();
      if (kl === 'istotal' || kl === 'is_total' || kl === 'total' || kl === 'type') return k;
    }
    return null;
  })();

  return rows.map((row, i) => {
    const label = String(row[labelKey] ?? '');
    const value = Number(row[valueKey] ?? 0) || 0;

    // Determine isTotal from explicit column, or auto-detect from label
    let isTotal = false;
    if (totalKey) {
      const tv = String(row[totalKey] ?? '').toLowerCase();
      isTotal = tv === 'yes' || tv === 'true' || tv === '1' || tv === 'total';
    } else {
      const ll = label.toLowerCase();
      isTotal = TOTAL_LABELS.some(t => ll.includes(t));
      // Also treat first/last rows as totals if they have absolute values
      // and the middle rows look like increments
      if (!isTotal && rows.length >= 3 && (i === 0 || i === rows.length - 1)) {
        const middleValues = rows.slice(1, -1).map(r => Math.abs(Number(r[valueKey] ?? 0)));
        const edgeValue = Math.abs(value);
        const maxMiddle = Math.max(...middleValues);
        // If edge value is much larger than middle values, it's likely a total
        if (edgeValue > maxMiddle * 1.5 && maxMiddle > 0) {
          isTotal = true;
        }
      }
    }

    return { label, value, isTotal };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const raw = extRows ? fromExportRows(extRows) : rawData;
  const data = computeProcessedData(raw);
  const allValues = data.flatMap((d) => [d.start, d.end]);
  return {
    processedData: data,
    xDomain: data.map((d) => d.label),
    yDomain: padDomain(0, Math.max(...allValues), 0.08),
  };
}
