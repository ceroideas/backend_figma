import type { ExportRow } from '@core/types';

export interface LBODatum {
  label: string;
  value: number;
  isTotal?: boolean;
}

export interface ProcessedLBODatum extends LBODatum {
  start: number;
  end: number;
}

const rawData: LBODatum[] = [
  { label: 'Entry Multiple', value: 2400, isTotal: true },
  { label: 'EBITDA Growth', value: 680 },
  { label: 'Margin Expansion', value: 320 },
  { label: 'Debt Paydown', value: 540 },
  { label: 'Multiple Expansion', value: 460 },
  { label: 'Exit Multiple', value: 4400, isTotal: true },
];

function computeProcessed(data: LBODatum[]): ProcessedLBODatum[] {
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

export const lboData: LBODatum[] = rawData;
export const processedData: ProcessedLBODatum[] = computeProcessed(rawData);

export const xDomain = processedData.map((d) => d.label);

const allValues = processedData.flatMap((d) => [d.start, d.end]);
export const yDomain: [number, number] = [0, Math.max(...allValues) * 1.1];

// Annotations
export const irr = 22.5;
export const moic = 1.83;

export function toExportRows(): ExportRow[] {
  return processedData.map((d, i) => ({
    '#': i + 1,
    Component: d.label,
    Type: d.isTotal ? 'Total' : 'Contribution',
    'Value ($M)': d.value,
    'Start ($M)': d.start,
    'End ($M)': d.end,
  }));
}

/** Case-insensitive column lookup matching exact toExportRows() names. */
function findKey(row: ExportRow, candidates: string[]): string | null {
  const keys = Object.keys(row);
  for (const c of candidates) {
    const found = keys.find(k => k.toLowerCase() === c.toLowerCase());
    if (found) return found;
  }
  return null;
}

export function fromExportRows(rows: ExportRow[]): LBODatum[] {
  if (!rows.length) return [];
  const first = rows[0];
  // Match columns from toExportRows(): Component, Type, Value ($M)
  const labelKey = findKey(first, ['Component', 'label', 'name', 'driver']);
  const valueKey = findKey(first, ['Value ($M)', 'Value', 'value', 'amount']);
  const typeKey = findKey(first, ['Type', 'type', 'isTotal', 'is_total']);
  if (!labelKey || !valueKey) return [];

  return rows.map((row) => {
    const label = String(row[labelKey] ?? '');
    const value = Number(row[valueKey] ?? 0) || 0;

    // Determine isTotal from the Type column: 'Total' means absolute bar from 0
    let isTotal = false;
    if (typeKey) {
      const tv = String(row[typeKey] ?? '').toLowerCase();
      isTotal = tv === 'total' || tv === 'yes' || tv === 'true' || tv === '1';
    }

    return { label, value, isTotal };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const raw = extRows ? fromExportRows(extRows) : rawData;
  const data = computeProcessed(raw);
  const allVals = data.flatMap((d) => [d.start, d.end]);
  const entryVal = data.length > 0 ? data[0].value : 0;
  const exitVal = data.length > 0 ? data[data.length - 1].value : 0;
  const resolvedMoic = entryVal > 0 ? Math.round((exitVal / entryVal) * 100) / 100 : 0;
  const years = 5; // standard LBO hold period
  const resolvedIrr = entryVal > 0
    ? Math.round((Math.pow(exitVal / entryVal, 1 / years) - 1) * 10000) / 100
    : 0;
  return {
    processedData: data,
    xDomain: data.map((d) => d.label),
    yDomain: [0, Math.max(...allVals) * 1.1] as [number, number],
    irr: extRows ? resolvedIrr : irr,
    moic: extRows ? resolvedMoic : moic,
  };
}
