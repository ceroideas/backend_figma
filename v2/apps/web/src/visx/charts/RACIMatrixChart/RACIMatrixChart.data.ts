import type { ExportRow } from '@core/types';
import { findStringColumn, stringColumns } from '@core/data';

export type RACIType = 'R' | 'A' | 'C' | 'I' | '';

export interface RACIMatrixChartDatum {
  activity: string;
  role: string;
  value: RACIType;
}

/** @deprecated Use RACIMatrixChartDatum */
export type RACICell = RACIMatrixChartDatum;

export const activities = [
  'Strategy Definition',
  'Market Analysis',
  'Product Design',
  'Development',
  'Quality Assurance',
  'Go-to-Market',
  'Sales Enablement',
  'Post-Launch Review',
];

export const roles = [
  'Exec Sponsor',
  'Project Lead',
  'Product Mgr',
  'Engineering',
  'Marketing',
  'Finance',
];

/**
 * RACI matrix: exactly one A (Accountable) per activity row.
 * R = Responsible, A = Accountable, C = Consulted, I = Informed
 */
const matrix: RACIType[][] = [
  // Exec   ProjLead  ProdMgr  Eng   Mktg   Fin
  ['A',    'R',      'C',     'I',  'C',   'I'],  // Strategy Definition
  ['I',    'C',      'A',     'I',  'R',   'C'],  // Market Analysis
  ['I',    'C',      'A',     'R',  'C',   'I'],  // Product Design
  ['I',    'A',      'C',     'R',  'I',   'I'],  // Development
  ['I',    'A',      'C',     'R',  'I',   'I'],  // Quality Assurance
  ['C',    'A',      'R',     'I',  'R',   'C'],  // Go-to-Market
  ['I',    'C',      'R',     'I',  'A',   'I'],  // Sales Enablement
  ['A',    'R',      'C',     'C',  'C',   'R'],  // Post-Launch Review
];

export const raciData: RACIMatrixChartDatum[] = matrix.flatMap(
  (rowValues, rowIndex) =>
    rowValues.map((value, colIndex) => ({
      activity: activities[rowIndex],
      role: roles[colIndex],
      value,
    })),
);

export const getActivity = (d: RACICell) => d.activity;
export const getRole = (d: RACICell) => d.role;
export const getValue = (d: RACICell) => d.value;

export const raciLabels: Record<RACIType, string> = {
  R: 'Responsible',
  A: 'Accountable',
  C: 'Consulted',
  I: 'Informed',
  '': '',
};

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const activity of activities) {
    const row: ExportRow = { Activity: activity };
    for (const role of roles) {
      const cell = raciData.find((d) => d.activity === activity && d.role === role);
      row[role] = cell?.value ?? '';
    }
    rows.push(row);
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): RACIMatrixChartDatum[] {
  if (!rows.length) return [];
  // RACI export format is a pivot: Activity | Role1 | Role2 | ...
  // Each row is an activity, each non-activity column is a role with RACI value
  const activityCol = findStringColumn(rows, ['activity', 'task', 'deliverable', 'item']);
  const allStr = stringColumns(rows);
  const roleColumns = allStr.filter(c => c !== activityCol);
  // If no role columns detected, try all keys except first (assume first is activity)
  const keys = Object.keys(rows[0]);
  const actKey = activityCol ?? keys[0];
  const roleCols = roleColumns.length > 0 ? roleColumns : keys.filter(k => k !== actKey);

  const cells: RACIMatrixChartDatum[] = [];
  for (const row of rows) {
    const activity = String(row[actKey] ?? '');
    for (const roleCol of roleCols) {
      const raw = String(row[roleCol] ?? '').trim().toUpperCase();
      const validValues = new Set<string>(['R', 'A', 'C', 'I']);
      const value: RACIType = validValues.has(raw) ? (raw as RACIType) : '';
      cells.push({ activity, role: roleCol, value });
    }
  }
  return cells;
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : raciData;
  const derivedActivities = [...new Set(data.map(d => d.activity))];
  const derivedRoles = [...new Set(data.map(d => d.role))];
  return {
    raciData: data,
    activities: derivedActivities,
    roles: derivedRoles,
  };
}
