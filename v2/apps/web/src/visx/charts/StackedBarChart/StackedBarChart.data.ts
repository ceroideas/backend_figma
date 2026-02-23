import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findStringColumn, remainingNumericColumns } from '@core/data';

export interface StackedBarDatum {
  quarter: string;
  saas: number;
  services: number;
  hardware: number;
  licensing: number;
}

export const stackedBarData: StackedBarDatum[] = [
  { quarter: 'Q1 2024', saas: 450, services: 320, hardware: 180, licensing: 150 },
  { quarter: 'Q2 2024', saas: 520, services: 340, hardware: 190, licensing: 160 },
  { quarter: 'Q3 2024', saas: 580, services: 360, hardware: 170, licensing: 175 },
  { quarter: 'Q4 2024', saas: 650, services: 380, hardware: 165, licensing: 185 },
  { quarter: 'Q1 2025', saas: 720, services: 400, hardware: 155, licensing: 195 },
  { quarter: 'Q2 2025', saas: 790, services: 420, hardware: 150, licensing: 210 },
  { quarter: 'Q3 2025', saas: 860, services: 440, hardware: 145, licensing: 225 },
  { quarter: 'Q4 2025', saas: 940, services: 460, hardware: 140, licensing: 240 },
];

export const getQuarter = (d: StackedBarDatum) => d.quarter;
export const getSaas = (d: StackedBarDatum) => d.saas;
export const getServices = (d: StackedBarDatum) => d.services;
export const getHardware = (d: StackedBarDatum) => d.hardware;
export const getLicensing = (d: StackedBarDatum) => d.licensing;

export const productLines = ['saas', 'services', 'hardware', 'licensing'] as const;
export type ProductLine = typeof productLines[number];

export const productLabels: Record<ProductLine, string> = {
  saas: 'SaaS',
  services: 'Services',
  hardware: 'Hardware',
  licensing: 'Licensing',
};

export const xDomain = stackedBarData.map(getQuarter);

// Calculate max stacked value
export const yDomain = padDomainFromZero(
  Math.max(
    ...stackedBarData.map(
      (d) => getSaas(d) + getServices(d) + getHardware(d) + getLicensing(d)
    )
  ),
  0.1,
);

export function toExportRows(): ExportRow[] {
  return stackedBarData.map((d) => ({
    Quarter: d.quarter,
    SaaS: d.saas,
    Services: d.services,
    Hardware: d.hardware,
    Licensing: d.licensing,
    Total: d.saas + d.services + d.hardware + d.licensing,
  }));
}

export function fromExportRows(rows: ExportRow[]): StackedBarDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['quarter', 'period', 'date', 'time', 'label']);
  if (!labelKey) return [];
  const numCols = remainingNumericColumns(rows, []);
  return rows.map(row => ({
    quarter: String(row[labelKey] ?? ''),
    saas: Number(row[numCols[0] ?? ''] ?? 0) || 0,
    services: Number(row[numCols[1] ?? ''] ?? 0) || 0,
    hardware: Number(row[numCols[2] ?? ''] ?? 0) || 0,
    licensing: Number(row[numCols[3] ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : stackedBarData;
  return {
    stackedBarData: data,
    xDomain: data.map(getQuarter),
    yDomain: padDomainFromZero(
  Math.max(
    ...data.map(
      (d) => getSaas(d) + getServices(d) + getHardware(d) + getLicensing(d)
    )
  ),
  0.1,
),
  };
}
