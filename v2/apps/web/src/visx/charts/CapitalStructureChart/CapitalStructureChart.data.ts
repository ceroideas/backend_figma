import type { ExportRow } from '@core/types';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface CapitalStructureDatum {
  year: string;
  seniorDebt: number;
  subDebt: number;
  preferredEquity: number;
  commonEquity: number;
  deRatio: number;
}

export const capitalData: CapitalStructureDatum[] = [
  { year: '2020', seniorDebt: 1200, subDebt: 400, preferredEquity: 200, commonEquity: 1800, deRatio: 0.89 },
  { year: '2021', seniorDebt: 1400, subDebt: 450, preferredEquity: 250, commonEquity: 2100, deRatio: 0.79 },
  { year: '2022', seniorDebt: 1100, subDebt: 350, preferredEquity: 300, commonEquity: 2400, deRatio: 0.54 },
  { year: '2023', seniorDebt: 900, subDebt: 300, preferredEquity: 350, commonEquity: 2800, deRatio: 0.38 },
  { year: '2024', seniorDebt: 750, subDebt: 250, preferredEquity: 400, commonEquity: 3200, deRatio: 0.28 },
];

export const stackKeys = ['seniorDebt', 'subDebt', 'preferredEquity', 'commonEquity'] as const;
export type StackKey = typeof stackKeys[number];

export const stackLabels: Record<StackKey, string> = {
  seniorDebt: 'Senior Debt',
  subDebt: 'Subordinated Debt',
  preferredEquity: 'Preferred Equity',
  commonEquity: 'Common Equity',
};

export const getYear = (d: CapitalStructureDatum) => d.year;
export const getTotal = (d: CapitalStructureDatum) =>
  d.seniorDebt + d.subDebt + d.preferredEquity + d.commonEquity;

export const xDomain = capitalData.map(getYear);

const maxTotal = Math.max(...capitalData.map(getTotal));
export const yDomain: [number, number] = [0, maxTotal * 1.1];

export const ratioDomain: [number, number] = [0, Math.max(...capitalData.map((d) => d.deRatio)) * 1.2];

export function toExportRows(): ExportRow[] {
  return capitalData.map((d) => ({
    Year: d.year,
    'Senior Debt ($M)': d.seniorDebt,
    'Subordinated Debt ($M)': d.subDebt,
    'Preferred Equity ($M)': d.preferredEquity,
    'Common Equity ($M)': d.commonEquity,
    'Total ($M)': getTotal(d),
    'D/E Ratio': d.deRatio,
  }));
}

export function fromExportRows(rows: ExportRow[]): CapitalStructureDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['year']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    year: String(row[labelKey] ?? ''),
    seniorDebt: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    subDebt: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    preferredEquity: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    commonEquity: Number(row[numCols[3] ?? ''] ?? 0) || 0,
    deRatio: Number(row[numCols[4] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : capitalData;
  const maxTotal = Math.max(...data.map(getTotal));
  return {
    capitalData: data,
    xDomain: data.map(getYear),
    yDomain: [0, maxTotal * 1.1],
    ratioDomain: [0, Math.max(...data.map((d) => d.deRatio)) * 1.2],
  };
}
