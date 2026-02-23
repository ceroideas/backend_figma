import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface DealTimelineDatum {
  id: string;
  name: string;
  startWeek: number;
  endWeek: number;
  phase: string;
}

/** @deprecated Use DealTimelineDatum instead */
export type Workstream = DealTimelineDatum;

export interface Milestone {
  id: string;
  name: string;
  week: number;
}

export const dealTimelineData: DealTimelineDatum[] = [
  { id: 'dd',   name: 'Due Diligence',       startWeek: 0,  endWeek: 8,  phase: 'analysis' },
  { id: 'reg',  name: 'Regulatory Approval',  startWeek: 4,  endWeek: 16, phase: 'regulatory' },
  { id: 'fin',  name: 'Financing',            startWeek: 2,  endWeek: 8,  phase: 'financial' },
  { id: 'int',  name: 'Integration Planning', startWeek: 6,  endWeek: 16, phase: 'integration' },
  { id: 'vote', name: 'Shareholder Vote',     startWeek: 14, endWeek: 18, phase: 'governance' },
  { id: 'cls',  name: 'Closing',              startWeek: 18, endWeek: 20, phase: 'closing' },
];

export const milestones: Milestone[] = [
  { id: 'm1', name: 'LOI Signed',        week: 0 },
  { id: 'm2', name: 'Board Approval',    week: 6 },
  { id: 'm3', name: 'Regulatory Filing', week: 10 },
  { id: 'm4', name: 'Closing',           week: 20 },
];

export const phases: string[] = [...new Set(dealTimelineData.map((w) => w.phase))];

export const getName = (d: DealTimelineDatum) => d.name;
export const getStartWeek = (d: DealTimelineDatum) => d.startWeek;
export const getEndWeek = (d: DealTimelineDatum) => d.endWeek;
export const getPhase = (d: DealTimelineDatum) => d.phase;
export const getDurationWeeks = (d: DealTimelineDatum) => d.endWeek - d.startWeek;

export const totalWeeks = Math.max(...dealTimelineData.map((w) => w.endWeek));
export const weekDomain: [number, number] = [0, totalWeeks];

/** Current week marker for "today" line */
export const currentWeek = 9;

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = dealTimelineData.map((w) => ({
    Type: 'Workstream',
    Name: w.name,
    'Start Week': w.startWeek,
    'End Week': w.endWeek,
    'Duration (weeks)': w.endWeek - w.startWeek,
    Phase: w.phase,
  }));
  milestones.forEach((m) => {
    rows.push({
      Type: 'Milestone',
      Name: m.name,
      'Start Week': m.week,
      'End Week': m.week,
      'Duration (weeks)': 0,
      Phase: '',
    });
  });
  return rows;
}

export function fromExportRows(rows: ExportRow[]): DealTimelineDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['id', 'identifier', 'key', 'code']);
  const valueKey = findNumericColumn(rows, ['startweek']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    id: String(row[labelKey] ?? ''),
    startWeek: Number(row[valueKey] ?? 0) || 0,
    name: '',
    endWeek: Number(row[findColumn(rows, ['endweek'], v => typeof v === 'number') ?? ''] ?? 0) || 0,
    phase: '',
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : dealTimelineData;
  const tw = Math.max(...data.map((w) => w.endWeek));
  return {
    workstreams: data,
    phases: [...new Set(data.map((w) => w.phase))],
    totalWeeks: tw,
    weekDomain: [0, tw] as [number, number],
  };
}
