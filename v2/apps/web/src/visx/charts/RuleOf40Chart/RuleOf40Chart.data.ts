import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface CompanyDatum {
  name: string;
  growth: number;
  margin: number;
  isOwn: boolean;
}

export const companyData: CompanyDatum[] = [
  { name: 'Acme SaaS', growth: 45, margin: 12, isOwn: true },
  { name: 'CloudCo', growth: 65, margin: -5, isOwn: false },
  { name: 'DataFlow', growth: 30, margin: 18, isOwn: false },
  { name: 'SecureNet', growth: 22, margin: 25, isOwn: false },
  { name: 'DevTools', growth: 80, margin: -15, isOwn: false },
  { name: 'FinStack', growth: 15, margin: 30, isOwn: false },
  { name: 'MLPlatform', growth: 55, margin: -8, isOwn: false },
  { name: 'APIHub', growth: 35, margin: 20, isOwn: false },
  { name: 'LogScale', growth: 25, margin: 10, isOwn: false },
  { name: 'PayFlow', growth: 18, margin: 35, isOwn: false },
  { name: 'ChatOps', growth: 70, margin: -20, isOwn: false },
  { name: 'HRCloud', growth: 12, margin: 22, isOwn: false },
];

export const xDomain: [number, number] = [-30, 100];
export const yDomain: [number, number] = [-30, 50];

/** Rule of 40 line points: growth + margin = 40 */
export const ruleOf40LinePoints = [
  { x: xDomain[0], y: 40 - xDomain[0] },
  { x: xDomain[1], y: 40 - xDomain[1] },
];

export function isAboveRule(d: CompanyDatum): boolean {
  return d.growth + d.margin >= 40;
}

export function toExportRows(): ExportRow[] {
  return companyData.map((d) => ({
    Company: d.name,
    'Revenue Growth (%)': d.growth,
    'Profit Margin (%)': d.margin,
    'Combined Score': d.growth + d.margin,
    'Rule of 40': isAboveRule(d) ? 'Pass' : 'Fail',
    'Own Company': d.isOwn ? 'Yes' : 'No',
  }));
}

export function fromExportRows(rows: ExportRow[]): CompanyDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({
    name: strCol ? String(row[strCol] ?? '') : '',
    growth: Number(row[numCols[0]] ?? 0),
    margin: Number(row[numCols[1]] ?? 0),
    isOwn: false,
  } as CompanyDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : companyData;
  const growths = data.map(d => d.growth);
  const margins = data.map(d => d.margin);
  const computedXDomain: [number, number] = [
    Math.min(...growths, -30),
    Math.max(...growths, 100),
  ];
  const computedYDomain: [number, number] = [
    Math.min(...margins, -30),
    Math.max(...margins, 50),
  ];
  return {
    companyData: data,
    xDomain: computedXDomain,
    yDomain: computedYDomain,
    ruleOf40LinePoints: [
      { x: computedXDomain[0], y: 40 - computedXDomain[0] },
      { x: computedXDomain[1], y: 40 - computedXDomain[1] },
    ],
  };
}
