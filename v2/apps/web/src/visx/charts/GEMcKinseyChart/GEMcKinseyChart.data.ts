import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface GEMcKinseyDatum {
  name: string;
  attractiveness: number;  // 1-3 (Low, Medium, High)
  strength: number;        // 1-3 (Weak, Medium, Strong)
  revenue: number;         // millions
}

export const geData: GEMcKinseyDatum[] = [
  { name: 'Cloud Infrastructure', attractiveness: 3, strength: 3, revenue: 480 },
  { name: 'AI & ML', attractiveness: 3, strength: 2, revenue: 220 },
  { name: 'Enterprise SaaS', attractiveness: 2, strength: 3, revenue: 390 },
  { name: 'Consumer Apps', attractiveness: 2, strength: 2, revenue: 310 },
  { name: 'Legacy Hosting', attractiveness: 1, strength: 2, revenue: 150 },
  { name: 'Hardware', attractiveness: 1, strength: 1, revenue: 180 },
  { name: 'Cybersecurity', attractiveness: 3, strength: 1, revenue: 120 },
  { name: 'Data Analytics', attractiveness: 2, strength: 1, revenue: 95 },
];

export type ActionLabel = 'Invest/Grow' | 'Selective' | 'Harvest/Divest';

/** Map (strength, attractiveness) to action label */
export function getActionLabel(strength: number, attractiveness: number): ActionLabel {
  if (strength + attractiveness >= 5) return 'Invest/Grow';
  if (strength + attractiveness <= 3) return 'Harvest/Divest';
  return 'Selective';
}

export const strengthLabels = ['Weak', 'Medium', 'Strong'];
export const attractivenessLabels = ['Low', 'Medium', 'High'];

export const getName = (d: GEMcKinseyDatum) => d.name;
export const getAttractiveness = (d: GEMcKinseyDatum) => d.attractiveness;
export const getStrength = (d: GEMcKinseyDatum) => d.strength;
export const getRevenue = (d: GEMcKinseyDatum) => d.revenue;

export const revenueDomain: [number, number] = [60, 500];

export function toExportRows(): ExportRow[] {
  return geData.map((d) => ({
    'Business Unit': d.name,
    'Industry Attractiveness': d.attractiveness,
    'Attractiveness Label': attractivenessLabels[d.attractiveness - 1],
    'Competitive Strength': d.strength,
    'Strength Label': strengthLabels[d.strength - 1],
    'Revenue ($M)': d.revenue,
    Action: getActionLabel(d.strength, d.attractiveness),
  }));
}

export function fromExportRows(rows: ExportRow[]): GEMcKinseyDatum[] {
  if (!rows.length) return [];
  const nameCol = findStringColumn(rows, ['business unit', 'name', 'unit', 'label', 'segment']);
  const attrCol = findNumericColumn(rows, ['attractiveness', 'industry attractiveness', 'industry']);
  const strCol = findColumn(rows, ['strength', 'competitive strength', 'competitive'], (v) => typeof v === 'number');
  const revCol = findColumn(rows, ['revenue', 'revenue ($m)', 'size', 'amount'], (v) => typeof v === 'number');
  return rows.map((row) => ({
    name: nameCol ? String(row[nameCol]) : '',
    attractiveness: attrCol ? Math.max(1, Math.min(3, Math.round(Number(row[attrCol])))) : 2,
    strength: strCol ? Math.max(1, Math.min(3, Math.round(Number(row[strCol])))) : 2,
    revenue: revCol ? Number(row[revCol]) || 0 : 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : geData;
  const revenues = data.map(getRevenue);
  return {
    geData: data,
    revenueDomain: extRows
      ? [Math.min(...revenues), Math.max(...revenues)] as [number, number]
      : revenueDomain,
  };
}
