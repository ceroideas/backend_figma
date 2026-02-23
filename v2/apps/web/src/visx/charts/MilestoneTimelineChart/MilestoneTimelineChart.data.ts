import type { ExportRow } from '@core/types';
import { findStringColumn, findColumn, isDateColumn, parseDate, analyzeRows } from '@core/data';

export type PhaseStatus = 'complete' | 'active' | 'upcoming';
export type MilestoneStatus = 'complete' | 'upcoming';

export interface MilestoneTimelineDatum {
  name: string;
  startDate: Date;
  endDate: Date;
  status: PhaseStatus;
}

/** @deprecated Use MilestoneTimelineDatum instead */
export type Phase = MilestoneTimelineDatum;

export interface Milestone {
  label: string;
  date: Date;
  status: MilestoneStatus;
  phase: string;
}

export const phases: MilestoneTimelineDatum[] = [
  { name: 'Planning', startDate: new Date('2025-01-15'), endDate: new Date('2025-03-31'), status: 'complete' },
  { name: 'Execution', startDate: new Date('2025-04-01'), endDate: new Date('2025-07-31'), status: 'complete' },
  { name: 'Review', startDate: new Date('2025-08-01'), endDate: new Date('2025-10-15'), status: 'active' },
  { name: 'Launch', startDate: new Date('2025-10-16'), endDate: new Date('2025-12-31'), status: 'upcoming' },
];

export const milestones: Milestone[] = [
  { label: 'Kickoff', date: new Date('2025-01-20'), status: 'complete', phase: 'Planning' },
  { label: 'Requirements Finalized', date: new Date('2025-03-01'), status: 'complete', phase: 'Planning' },
  { label: 'Design Approved', date: new Date('2025-04-15'), status: 'complete', phase: 'Execution' },
  { label: 'Alpha Build', date: new Date('2025-05-30'), status: 'complete', phase: 'Execution' },
  { label: 'Beta Release', date: new Date('2025-07-15'), status: 'complete', phase: 'Execution' },
  { label: 'UAT Complete', date: new Date('2025-09-01'), status: 'upcoming', phase: 'Review' },
  { label: 'Final Sign-off', date: new Date('2025-10-10'), status: 'upcoming', phase: 'Review' },
  { label: 'Go Live', date: new Date('2025-11-15'), status: 'upcoming', phase: 'Launch' },
];

export const today = new Date('2025-08-20');

export const milestoneTimelineData: MilestoneTimelineDatum[] = phases;

export const getName = (d: MilestoneTimelineDatum) => d.name;
export const getStartDate = (d: MilestoneTimelineDatum) => d.startDate;
export const getEndDate = (d: MilestoneTimelineDatum) => d.endDate;

export function toExportRows(): ExportRow[] {
  const phaseRows = phases.map((p) => ({
    Type: 'Phase' as string | number,
    Name: p.name as string | number,
    'Start Date': p.startDate.toISOString().slice(0, 10) as string | number,
    'End Date': p.endDate.toISOString().slice(0, 10) as string | number,
    Status: p.status as string | number,
  }));

  const milestoneRows = milestones.map((m) => ({
    Type: 'Milestone' as string | number,
    Name: m.label as string | number,
    'Start Date': m.date.toISOString().slice(0, 10) as string | number,
    'End Date': m.date.toISOString().slice(0, 10) as string | number,
    Status: m.status as string | number,
  }));

  return [...phaseRows, ...milestoneRows];
}

export function fromExportRows(rows: ExportRow[]): MilestoneTimelineDatum[] {
  if (!rows.length) return [];

  const typeCol = findColumn(rows, ['type', 'kind', 'category']);
  const nameCol = findStringColumn(rows, ['name', 'label', 'phase', 'milestone', 'title', 'event']);
  const startCol = findColumn(rows, ['start date', 'start', 'begin', 'from'], (v) => typeof v === 'string');
  const endCol = findColumn(rows, ['end date', 'end', 'finish', 'to', 'due'], (v) => typeof v === 'string');
  const statusCol = findColumn(rows, ['status', 'state', 'progress'], (v) => typeof v === 'string');

  // Filter phase rows if we have a type column, otherwise treat all as phases
  const phaseRows = typeCol
    ? rows.filter((r) => {
        const t = String(r[typeCol] ?? '').toLowerCase();
        return t === 'phase' || t === '';
      })
    : rows;

  return phaseRows.map((row) => {
    const name = nameCol ? String(row[nameCol] ?? '') : '';
    const startRaw = startCol ? String(row[startCol] ?? '') : '';
    const endRaw = endCol ? String(row[endCol] ?? '') : '';
    const statusRaw = statusCol ? String(row[statusCol] ?? '').toLowerCase() : 'upcoming';
    const status: PhaseStatus = (statusRaw === 'complete' || statusRaw === 'active' || statusRaw === 'upcoming')
      ? statusRaw
      : 'upcoming';
    const startDate = parseDate(startRaw) ?? new Date();
    const endDate = parseDate(endRaw) ?? new Date();
    return { name, startDate, endDate, status };
  });
}

function extractMilestones(rows: ExportRow[]): Milestone[] {
  const typeCol = findColumn(rows, ['type', 'kind', 'category']);
  if (!typeCol) return milestones; // fallback to static

  const nameCol = findStringColumn(rows, ['name', 'label', 'milestone', 'title', 'event']);
  const startCol = findColumn(rows, ['start date', 'start', 'begin', 'from', 'date'], (v) => typeof v === 'string');
  const statusCol = findColumn(rows, ['status', 'state', 'progress'], (v) => typeof v === 'string');
  const phaseCol = findColumn(rows, ['phase', 'group', 'category'], (v) => typeof v === 'string');

  const msRows = rows.filter((r) => String(r[typeCol] ?? '').toLowerCase() === 'milestone');
  if (!msRows.length) return milestones;

  return msRows.map((row) => {
    const label = nameCol ? String(row[nameCol] ?? '') : '';
    const dateRaw = startCol ? String(row[startCol] ?? '') : '';
    const date = parseDate(dateRaw) ?? new Date();
    const statusRaw = statusCol ? String(row[statusCol] ?? '').toLowerCase() : 'upcoming';
    const status: MilestoneStatus = statusRaw === 'complete' ? 'complete' : 'upcoming';
    const phase = phaseCol ? String(row[phaseCol] ?? '') : '';
    return { label, date, status, phase };
  });
}

function computeTimelineDomain(phasesData: MilestoneTimelineDatum[], msData: Milestone[]): [Date, Date] {
  const allDates = [
    ...phasesData.flatMap((p) => [p.startDate, p.endDate]),
    ...msData.map((m) => m.date),
  ].filter((d) => d instanceof Date && !isNaN(d.getTime()));
  if (!allDates.length) return [new Date('2025-01-01'), new Date('2026-01-15')];
  const min = new Date(Math.min(...allDates.map((d) => d.getTime())));
  const max = new Date(Math.max(...allDates.map((d) => d.getTime())));
  // Add padding: 15 days before and after
  min.setDate(min.getDate() - 15);
  max.setDate(max.getDate() + 15);
  return [min, max];
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const phasesData = fromExportRows(extRows);
    const msData = extractMilestones(extRows);
    const domain = computeTimelineDomain(phasesData, msData);
    return {
      phases: phasesData,
      milestones: msData,
      today,
      timelineDomain: domain,
    };
  }
  return {
    phases,
    milestones,
    today,
    timelineDomain: [new Date('2025-01-01'), new Date('2026-01-15')] as [Date, Date],
  };
}
