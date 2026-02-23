import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface StakeholderDatum {
  name: string;
  power: number;
  interest: number;
}

export const stakeholderData: StakeholderDatum[] = [
  { name: 'CEO', power: 9, interest: 8 },
  { name: 'Board', power: 10, interest: 6 },
  { name: 'Customers', power: 5, interest: 9 },
  { name: 'Employees', power: 6, interest: 7 },
  { name: 'Investors', power: 9, interest: 7 },
  { name: 'Regulators', power: 8, interest: 4 },
  { name: 'Suppliers', power: 4, interest: 5 },
  { name: 'Media', power: 3, interest: 8 },
  { name: 'Community', power: 2, interest: 6 },
  { name: 'Competitors', power: 3, interest: 3 },
  { name: 'Partners', power: 7, interest: 8 },
  { name: 'Unions', power: 6, interest: 3 },
  { name: 'Gov Agencies', power: 7, interest: 5 },
  { name: 'Analysts', power: 4, interest: 7 },
  { name: 'NGOs', power: 2, interest: 4 },
];

export const getName = (d: StakeholderDatum) => d.name;
export const getPower = (d: StakeholderDatum) => d.power;
export const getInterest = (d: StakeholderDatum) => d.interest;

export type Quadrant = 'Monitor' | 'Keep Informed' | 'Keep Satisfied' | 'Manage Closely';

export function getQuadrant(d: StakeholderDatum): Quadrant {
  if (d.power >= 5 && d.interest >= 5) return 'Manage Closely';
  if (d.power >= 5 && d.interest < 5) return 'Keep Satisfied';
  if (d.power < 5 && d.interest >= 5) return 'Keep Informed';
  return 'Monitor';
}

export function toExportRows(): ExportRow[] {
  return stakeholderData.map((d) => ({
    Name: d.name,
    Power: d.power,
    Interest: d.interest,
    Quadrant: getQuadrant(d),
  }));
}

export function fromExportRows(rows: ExportRow[]): StakeholderDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['name', 'label', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['power']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    name: String(row[labelKey] ?? ''),
    power: Number(row[valueKey] ?? 0) || 0,
    interest: Number(row[findColumn(rows, ['interest'], v => typeof v === 'number') ?? ''] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : stakeholderData;
  return {
    stakeholderData: data,
  };
}
