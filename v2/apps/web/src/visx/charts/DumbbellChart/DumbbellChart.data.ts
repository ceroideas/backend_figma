import type { ExportRow } from '@core/types';
import { padDomainFromZero } from '@core/utils/domainPad';
import { findStringColumn, findColumn } from '@core/data';

export interface DumbbellDatum {
  department: string;
  before: number;
  after: number;
  change: number;
}

export const dumbbellData: DumbbellDatum[] = [
  { department: 'Marketing', before: 68, after: 85, change: 17 },
  { department: 'Engineering', before: 72, after: 88, change: 16 },
  { department: 'Sales', before: 65, after: 78, change: 13 },
  { department: 'Product', before: 70, after: 82, change: 12 },
  { department: 'Support', before: 62, after: 73, change: 11 },
  { department: 'HR', before: 58, after: 67, change: 9 },
  { department: 'Finance', before: 64, after: 71, change: 7 },
  { department: 'Operations', before: 60, after: 65, change: 5 },
].sort((a, b) => b.change - a.change);

export const getDepartment = (d: DumbbellDatum) => d.department;
export const getBefore = (d: DumbbellDatum) => d.before;
export const getAfter = (d: DumbbellDatum) => d.after;
export const getChange = (d: DumbbellDatum) => d.change;

export const yDomain = dumbbellData.map(getDepartment);
export const xDomain = padDomainFromZero(Math.max(...dumbbellData.map(getAfter)), 0.1);

export function toExportRows(): ExportRow[] {
  return dumbbellData.map((d) => ({
    Department: d.department,
    '2023 Score': d.before,
    '2024 Score': d.after,
    Change: d.change,
  }));
}

export function fromExportRows(rows: ExportRow[]): DumbbellDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['department', 'name', 'label', 'category', 'region', 'group']);
  const startKey = findColumn(rows, ['before', 'start', 'initial', 'from', 'min', 'low'], v => typeof v === 'number');
  const endKey = findColumn(rows, ['after', 'end', 'final', 'to', 'max', 'high'], v => typeof v === 'number');
  if (!startKey || !endKey) return [];
  return rows.map((row, i) => ({
    department: String(row[labelKey ?? ''] ?? ''),
    before: Number(row[startKey] ?? 0),
    after: Number(row[endKey] ?? 0),
    change: Number(row[findColumn(rows, ['change'], v => typeof v === 'number') ?? ''] ?? 0) || 0,
  } as DumbbellDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : dumbbellData;
  return {
    dumbbellData: data,
    yDomain: data.map(getDepartment),
    xDomain: padDomainFromZero(Math.max(...data.map(getAfter)), 0.1),
  };
}
