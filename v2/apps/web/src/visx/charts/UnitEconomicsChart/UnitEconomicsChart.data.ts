import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface LTVSegment {
  label: string;
  value: number;
}

export interface UnitEconomicsDatum {
  ltv: number;
  cac: number;
  ltvSegments: LTVSegment[];
  arpu: number;
  grossMargin: number;
  lifetimeMonths: number;
  paybackMonths: number;
}

const ltvSegments: LTVSegment[] = [
  { label: 'Year 1', value: 3600 },
  { label: 'Year 2', value: 4200 },
  { label: 'Year 3+', value: 4200 },
];

export const unitData: UnitEconomicsDatum = {
  ltv: 12000,
  cac: 3000,
  ltvSegments,
  arpu: 350,
  grossMargin: 78,
  lifetimeMonths: 34,
  paybackMonths: 8,
};

export const ltvCacRatio = Math.round((unitData.ltv / unitData.cac) * 10) / 10;

export const metrics = [
  { label: 'Monthly ARPU', value: `$${unitData.arpu}` },
  { label: 'Gross Margin', value: `${unitData.grossMargin}%` },
  { label: 'Avg Lifetime', value: `${unitData.lifetimeMonths}mo` },
  { label: 'Payback', value: `${unitData.paybackMonths}mo` },
];

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [
    { Metric: 'Customer LTV', Value: `$${unitData.ltv.toLocaleString()}` },
    ...ltvSegments.map((s) => ({
      Metric: `  ${s.label}`,
      Value: `$${s.value.toLocaleString()}`,
    })),
    { Metric: 'Customer CAC', Value: `$${unitData.cac.toLocaleString()}` },
    { Metric: 'LTV:CAC Ratio', Value: `${ltvCacRatio}x` },
    { Metric: 'Monthly ARPU', Value: `$${unitData.arpu}` },
    { Metric: 'Gross Margin', Value: `${unitData.grossMargin}%` },
    { Metric: 'Avg Customer Lifetime', Value: `${unitData.lifetimeMonths} months` },
    { Metric: 'Payback Period', Value: `${unitData.paybackMonths} months` },
  ];
  return rows;
}

export function fromExportRows(rows: ExportRow[]): LTVSegment[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['label', 'name', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    label: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,
  }));
}

/** Build a full UnitEconomicsDatum from imported LTVSegment[] rows. */
function buildUnitData(segments: LTVSegment[]): UnitEconomicsDatum {
  const ltv = segments.reduce((sum, s) => sum + s.value, 0);
  // Use sensible defaults when importing; CAC defaults to 25% of LTV
  const cac = Math.round(ltv * 0.25);
  const grossMargin = 78;
  const arpu = Math.round(ltv / 34);
  return {
    ltv,
    cac,
    ltvSegments: segments,
    arpu,
    grossMargin,
    lifetimeMonths: 34,
    paybackMonths: Math.round(cac / (arpu * (grossMargin / 100))) || 8,
  };
}

export function resolveData(extRows?: ExportRow[]) {
  const data: UnitEconomicsDatum = extRows ? buildUnitData(fromExportRows(extRows)) : unitData;
  return {
    unitData: data,
    ltvCacRatio: Math.round((data.ltv / data.cac) * 10) / 10,
    metrics: [
      { label: 'Monthly ARPU', value: `$${data.arpu}` },
      { label: 'Gross Margin', value: `${data.grossMargin}%` },
      { label: 'Avg Lifetime', value: `${data.lifetimeMonths}mo` },
      { label: 'Payback', value: `${data.paybackMonths}mo` },
    ],
  };
}
