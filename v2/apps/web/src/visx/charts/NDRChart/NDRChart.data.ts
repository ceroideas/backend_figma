import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface NDRDatum {
  month: string;
  date: Date;
  grossRetention: number;
  expansion: number;
  contraction: number;
  ndr: number;
}

const rawData = [
  { month: 'Jan', grossRetention: 92, expansion: 28, contraction: 5 },
  { month: 'Feb', grossRetention: 91, expansion: 27, contraction: 4 },
  { month: 'Mar', grossRetention: 93, expansion: 30, contraction: 6 },
  { month: 'Apr', grossRetention: 92, expansion: 29, contraction: 5 },
  { month: 'May', grossRetention: 94, expansion: 31, contraction: 4 },
  { month: 'Jun', grossRetention: 93, expansion: 32, contraction: 5 },
  { month: 'Jul', grossRetention: 94, expansion: 30, contraction: 4 },
  { month: 'Aug', grossRetention: 93, expansion: 33, contraction: 6 },
  { month: 'Sep', grossRetention: 95, expansion: 31, contraction: 4 },
  { month: 'Oct', grossRetention: 94, expansion: 34, contraction: 5 },
  { month: 'Nov', grossRetention: 95, expansion: 32, contraction: 4 },
  { month: 'Dec', grossRetention: 94, expansion: 35, contraction: 5 },
];

export const ndrData: NDRDatum[] = rawData.map((d, i) => ({
  month: d.month,
  date: new Date(2025, i, 1),
  grossRetention: d.grossRetention,
  expansion: d.expansion,
  contraction: d.contraction,
  ndr: d.grossRetention + d.expansion - d.contraction,
}));

export const keys = ['grossRetention', 'expansion'] as const;
export type NDRKey = typeof keys[number];

export const currentNDR = ndrData[ndrData.length - 1].ndr;

export const yDomainMax = Math.max(
  ...ndrData.map((d) => d.grossRetention + d.expansion),
) * 1.05;

export const yDomainMin = Math.min(
  ...ndrData.map((d) => -d.contraction),
) * 1.3;

export function toExportRows(): ExportRow[] {
  return ndrData.map((d) => ({
    Month: d.month,
    'Gross Retention (%)': d.grossRetention,
    'Expansion (%)': d.expansion,
    'Contraction (%)': d.contraction,
    'NDR (%)': d.ndr,
  }));
}

export function fromExportRows(rows: ExportRow[]): NDRDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['month']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    month: String(row[labelKey] ?? ''),
    date: new Date(),
    grossRetention: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    expansion: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    contraction: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    ndr: Number(row[numCols[3] ?? ''] ?? 0) || 0,
  } as NDRDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : ndrData;
  return {
    ndrData: data,
    currentNDR: data[data.length - 1].ndr,
    yDomainMax: Math.max(
  ...data.map((d) => d.grossRetention + d.expansion),
) * 1.05,
    yDomainMin: Math.min(
  ...data.map((d) => -d.contraction),
) * 1.3,
  };
}
