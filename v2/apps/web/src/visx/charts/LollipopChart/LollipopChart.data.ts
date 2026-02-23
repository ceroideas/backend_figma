import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface LollipopDatum {
  feature: string;
  satisfaction: number;
}

export const lollipopData: LollipopDatum[] = [
  { feature: 'Easy to Use', satisfaction: 92 },
  { feature: 'Fast Performance', satisfaction: 88 },
  { feature: 'Reliable', satisfaction: 85 },
  { feature: 'Good Documentation', satisfaction: 78 },
  { feature: 'Customer Support', satisfaction: 74 },
  { feature: 'Mobile Experience', satisfaction: 71 },
  { feature: 'Customization', satisfaction: 68 },
  { feature: 'Integration Options', satisfaction: 65 },
  { feature: 'Pricing', satisfaction: 58 },
  { feature: 'Advanced Features', satisfaction: 52 },
].sort((a, b) => b.satisfaction - a.satisfaction);

export const getFeature = (d: LollipopDatum) => d.feature;
export const getSatisfaction = (d: LollipopDatum) => d.satisfaction;

export const yDomain = lollipopData.map(getFeature);
export const xDomain = [0, 100];

export function toExportRows(): ExportRow[] {
  return lollipopData.map((d) => ({
    Feature: d.feature,
    'Satisfaction Score': d.satisfaction,
  }));
}

export function fromExportRows(rows: ExportRow[]): LollipopDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['feature']);
  const valueKey = findNumericColumn(rows, ['satisfaction', 'satisfaction score']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    feature: String(row[labelKey] ?? ''),
    satisfaction: Number(row[valueKey] ?? 0) || 0,

  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : lollipopData;
  return {
    lollipopData: data,
    yDomain: data.map(getFeature),
  };
}
