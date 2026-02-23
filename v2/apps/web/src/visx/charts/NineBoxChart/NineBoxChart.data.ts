import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface NineBoxDatum {
  name: string;
  performance: number;   // 1-3 (Low, Medium, High)
  potential: number;      // 1-3 (Low, Medium, High)
  headcount: number;
}

export const nineBoxData: NineBoxDatum[] = [
  { name: 'Alice Chen', performance: 3, potential: 3, headcount: 12 },
  { name: 'Bob Patel', performance: 3, potential: 2, headcount: 8 },
  { name: 'Carol Wu', performance: 2, potential: 3, headcount: 15 },
  { name: 'Dan Reyes', performance: 2, potential: 2, headcount: 20 },
  { name: 'Eva Novak', performance: 1, potential: 3, headcount: 5 },
  { name: 'Frank Kim', performance: 3, potential: 1, headcount: 18 },
  { name: 'Grace Liu', performance: 1, potential: 2, headcount: 10 },
  { name: 'Hiro Tanaka', performance: 2, potential: 1, headcount: 14 },
  { name: 'Ines Moreno', performance: 1, potential: 1, headcount: 6 },
  { name: 'Jack Peters', performance: 3, potential: 3, headcount: 9 },
  { name: 'Kira Osman', performance: 2, potential: 2, headcount: 11 },
  { name: 'Leo Fischer', performance: 1, potential: 2, headcount: 7 },
];

export type ZoneLabel =
  | 'Stars'
  | 'High Performers'
  | 'High Potentials'
  | 'Core Players'
  | 'Inconsistent'
  | 'Up or Out'
  | 'Workhorses'
  | 'Underperformers'
  | 'Misfit';

/** Map (performance, potential) to zone label */
export function getZoneLabel(perf: number, pot: number): ZoneLabel {
  const map: Record<string, ZoneLabel> = {
    '3-3': 'Stars',
    '3-2': 'High Performers',
    '2-3': 'High Potentials',
    '2-2': 'Core Players',
    '1-3': 'Up or Out',
    '3-1': 'Workhorses',
    '1-2': 'Inconsistent',
    '2-1': 'Inconsistent',
    '1-1': 'Misfit',
  };
  return map[`${perf}-${pot}`] ?? 'Core Players';
}

export const performanceLabels = ['Low', 'Medium', 'High'];
export const potentialLabels = ['Low', 'Medium', 'High'];

export const getName = (d: NineBoxDatum) => d.name;
export const getPerformance = (d: NineBoxDatum) => d.performance;
export const getPotential = (d: NineBoxDatum) => d.potential;
export const getHeadcount = (d: NineBoxDatum) => d.headcount;

export function toExportRows(): ExportRow[] {
  return nineBoxData.map((d) => ({
    Name: d.name,
    Performance: d.performance,
    'Performance Label': performanceLabels[d.performance - 1],
    Potential: d.potential,
    'Potential Label': potentialLabels[d.potential - 1],
    Headcount: d.headcount,
    Zone: getZoneLabel(d.performance, d.potential),
  }));
}

export function fromExportRows(rows: ExportRow[]): NineBoxDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['name', 'label', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['headcount']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    name: String(row[labelKey] ?? ''),
    headcount: Number(row[valueKey] ?? 0) || 0,
    performance: '' as any,
    potential: '' as any,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : nineBoxData;
  return {
    nineBoxData: data,
  };
}
