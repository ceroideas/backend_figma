import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';
import { padDomain } from '@core/utils/domainPad';

export interface FactorDatum {
  factor: string;
  contribution: number; // in basis points
  isTotal?: boolean;
}

export const factorData: FactorDatum[] = [
  { factor: 'Market', contribution: 185 },
  { factor: 'Size', contribution: -42 },
  { factor: 'Value', contribution: 73 },
  { factor: 'Momentum', contribution: 56 },
  { factor: 'Quality', contribution: 28 },
  { factor: 'Sector', contribution: -18 },
  { factor: 'Selection', contribution: 95 },
  { factor: 'Interaction', contribution: -31 },
];

const totalContribution = factorData.reduce((sum, d) => sum + d.contribution, 0);

export const allData: FactorDatum[] = [
  ...factorData,
  { factor: 'Total Return', contribution: totalContribution, isTotal: true },
];

/* ── Domain helpers ────────────────────────────────────────────────── */

const allValues = allData.map((d) => d.contribution);
export const xDomain: [number, number] = padDomain(
  Math.min(...allValues, 0),
  Math.max(...allValues, 0),
  0.15,
);

/* ── Accessors ─────────────────────────────────────────────────────── */

export const getFactor = (d: FactorDatum) => d.factor;
export const getContribution = (d: FactorDatum) => d.contribution;

/* ── Format helper ─────────────────────────────────────────────────── */

export function formatBps(v: number): string {
  const sign = v >= 0 ? '+' : '';
  return `${sign}${v}bps`;
}

/* ── Export ─────────────────────────────────────────────────────────── */

export function toExportRows(): ExportRow[] {
  return allData.map((d) => ({
    Factor: d.factor,
    'Contribution (bps)': d.contribution,
    Type: d.isTotal ? 'Total' : 'Factor',
  }));
}

export function fromExportRows(rows: ExportRow[]): FactorDatum[] {
  if (!rows.length) return [];
  const strCol = findStringColumn(rows, ['factor', 'name', 'category', 'label']);
  const numCol = findNumericColumn(rows, ['contribution', 'bps', 'value', 'return']);
  return rows.map(row => ({
    factor: strCol ? String(row[strCol] ?? '') : '',
    contribution: numCol ? Number(row[numCol] ?? 0) || 0 : 0,
    isTotal: false,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const raw = extRows ? fromExportRows(extRows) : factorData;
  const total = raw.reduce((sum, d) => sum + d.contribution, 0);
  const resolved: FactorDatum[] = [
    ...raw,
    { factor: 'Total Return', contribution: total, isTotal: true },
  ];
  const allValues = resolved.map((d) => d.contribution);
  return {
    allData: resolved,
    xDomain: padDomain(
      Math.min(...allValues, 0),
      Math.max(...allValues, 0),
      0.15,
    ),
  };
}
