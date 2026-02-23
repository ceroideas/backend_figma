import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface StakeholderDatum {
  name: string;
  power: number;     // 0-10
  interest: number;  // 0-10
  influence: number; // relative size 1-5
}

export const stakeholderMapData: StakeholderDatum[] = [
  { name: 'CEO',              power: 9.5, interest: 8.5, influence: 5 },
  { name: 'Board of Directors', power: 9,   interest: 6,   influence: 4 },
  { name: 'Key Customers',    power: 5,   interest: 9,   influence: 4 },
  { name: 'Employees',        power: 6,   interest: 7.5, influence: 3 },
  { name: 'Shareholders',     power: 8.5, interest: 7,   influence: 5 },
  { name: 'Regulators',       power: 8,   interest: 3.5, influence: 4 },
  { name: 'Suppliers',        power: 4,   interest: 4.5, influence: 2 },
  { name: 'Media',            power: 3,   interest: 8,   influence: 3 },
  { name: 'Local Community',  power: 2,   interest: 6,   influence: 2 },
  { name: 'Competitors',      power: 3.5, interest: 2.5, influence: 2 },
  { name: 'Strategic Partners', power: 7,  interest: 8.5, influence: 3 },
  { name: 'Union Reps',       power: 5.5, interest: 3,   influence: 2 },
];

export const getName = (d: StakeholderDatum) => d.name;
export const getPower = (d: StakeholderDatum) => d.power;
export const getInterest = (d: StakeholderDatum) => d.interest;
export const getInfluence = (d: StakeholderDatum) => d.influence;

export type QuadrantName = 'Monitor' | 'Keep Informed' | 'Keep Satisfied' | 'Manage Closely';

export function getQuadrant(d: StakeholderDatum): QuadrantName {
  if (d.power >= 5 && d.interest >= 5) return 'Manage Closely';
  if (d.power >= 5 && d.interest < 5) return 'Keep Satisfied';
  if (d.power < 5 && d.interest >= 5) return 'Keep Informed';
  return 'Monitor';
}

/** Base bubble radius + influence scaling */
export function getBubbleRadius(d: StakeholderDatum): number {
  return 4 + d.influence * 2.5;
}

export function toExportRows(): ExportRow[] {
  return stakeholderMapData.map((d) => ({
    Name: d.name,
    Power: d.power,
    Interest: d.interest,
    Influence: d.influence,
    Quadrant: getQuadrant(d),
  }));
}

export function fromExportRows(rows: ExportRow[]): StakeholderDatum[] {
  if (!rows.length) return [];
  const nameKey = findStringColumn(rows, ['name', 'stakeholder', 'label', 'role']);
  const powerKey = findNumericColumn(rows, ['power', 'authority']);
  const interestKey = findNumericColumn(rows, ['interest', 'engagement']);
  const influenceKey = findNumericColumn(rows, ['influence', 'impact', 'size']);
  if (!nameKey) return [];
  return rows.map((row) => ({
    name: String(row[nameKey] ?? ''),
    power: powerKey ? Number(row[powerKey]) || 5 : 5,
    interest: interestKey ? Number(row[interestKey]) || 5 : 5,
    influence: influenceKey ? Number(row[influenceKey]) || 3 : 3,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : stakeholderMapData;
  return {
    stakeholderMapData: data,
  };
}
