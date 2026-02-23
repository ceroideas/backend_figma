import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export type Attractiveness = 'High' | 'Medium' | 'Low';
export type Strength = 'Strong' | 'Average' | 'Weak';

export interface McKinseyDatum {
  unit: string;
  attractiveness: Attractiveness;
  strength: Strength;
  revenue: number;
}

export const attractivenessLevels: Attractiveness[] = ['High', 'Medium', 'Low'];
export const strengthLevels: Strength[] = ['Strong', 'Average', 'Weak'];

export const mckinseyData: McKinseyDatum[] = [
  { unit: 'Cloud Platform', attractiveness: 'High', strength: 'Strong', revenue: 420 },
  { unit: 'AI Services', attractiveness: 'High', strength: 'Average', revenue: 280 },
  { unit: 'Mobile Suite', attractiveness: 'Medium', strength: 'Strong', revenue: 350 },
  { unit: 'Data Warehouse', attractiveness: 'Medium', strength: 'Average', revenue: 190 },
  { unit: 'Legacy ERP', attractiveness: 'Low', strength: 'Weak', revenue: 150 },
  { unit: 'IoT Hub', attractiveness: 'High', strength: 'Weak', revenue: 90 },
  { unit: 'Security Tools', attractiveness: 'Medium', strength: 'Weak', revenue: 120 },
  { unit: 'Analytics Pro', attractiveness: 'Low', strength: 'Strong', revenue: 220 },
];

export const maxRevenue = Math.max(...mckinseyData.map((d) => d.revenue));

export const getUnit = (d: McKinseyDatum) => d.unit;
export const getAttractiveness = (d: McKinseyDatum) => d.attractiveness;
export const getStrength = (d: McKinseyDatum) => d.strength;
export const getRevenue = (d: McKinseyDatum) => d.revenue;

export function toExportRows(): ExportRow[] {
  return mckinseyData.map((d) => ({
    Unit: d.unit,
    Attractiveness: d.attractiveness,
    Strength: d.strength,
    Revenue: d.revenue,
  }));
}

export function fromExportRows(rows: ExportRow[]): McKinseyDatum[] {
  if (!rows.length) return [];
  const unitCol = findStringColumn(rows, ['unit', 'name', 'business', 'product', 'label']);
  const revenueCol = findNumericColumn(rows, ['revenue', 'sales', 'value', 'size']);
  const attractCol = findStringColumn(rows, ['attractiveness', 'industry attractiveness', 'market attractiveness']);
  const strengthCol = findStringColumn(rows, ['strength', 'competitive strength', 'competitive position']);
  if (!unitCol) return [];
  return rows.map(row => {
    const rawAttract = String(row[attractCol ?? ''] ?? '');
    const rawStrength = String(row[strengthCol ?? ''] ?? '');
    return {
      unit: String(row[unitCol] ?? ''),
      revenue: revenueCol ? (Number(row[revenueCol] ?? 0) || 0) : 0,
      attractiveness: (attractivenessLevels.includes(rawAttract as Attractiveness) ? rawAttract : 'Medium') as Attractiveness,
      strength: (strengthLevels.includes(rawStrength as Strength) ? rawStrength : 'Average') as Strength,
    };
  });
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : mckinseyData;
  return {
    mckinseyData: data,
    maxRevenue: Math.max(...data.map((d) => d.revenue)),
  };
}
