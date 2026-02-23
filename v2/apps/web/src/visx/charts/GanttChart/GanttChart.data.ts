import type { ExportRow } from '@core/types';
import { findStringColumn, findColumn } from '@core/data';

export interface GanttDatum {
  id: string;
  name: string;
  phase: string;
  start: string; // YYYY-MM-DD
  end: string;   // YYYY-MM-DD
  progress: number; // 0-1
  color?: string;
}

/** Legacy alias */
export type GanttTask = GanttDatum;

export const ganttData: GanttTask[] = [
  // Planning
  { id: 'p1', name: 'Research',       phase: 'Planning',     start: '2025-01-01', end: '2025-01-20', progress: 1.0 },
  { id: 'p2', name: 'Requirements',   phase: 'Planning',     start: '2025-01-10', end: '2025-02-05', progress: 1.0 },
  { id: 'p3', name: 'Design',         phase: 'Planning',     start: '2025-01-25', end: '2025-02-20', progress: 0.9 },
  { id: 'p4', name: 'Architecture',   phase: 'Planning',     start: '2025-02-01', end: '2025-02-25', progress: 0.85 },
  // Development
  { id: 'd1', name: 'Frontend',       phase: 'Development',  start: '2025-02-15', end: '2025-04-10', progress: 0.7 },
  { id: 'd2', name: 'Backend',        phase: 'Development',  start: '2025-02-20', end: '2025-04-15', progress: 0.65 },
  { id: 'd3', name: 'API Integration',phase: 'Development',  start: '2025-03-15', end: '2025-04-20', progress: 0.5 },
  { id: 'd4', name: 'Testing',        phase: 'Development',  start: '2025-04-01', end: '2025-05-05', progress: 0.4 },
  // Launch
  { id: 'l1', name: 'Staging',        phase: 'Launch',       start: '2025-04-20', end: '2025-05-10', progress: 0.35 },
  { id: 'l2', name: 'User Testing',   phase: 'Launch',       start: '2025-05-01', end: '2025-05-20', progress: 0.3 },
  { id: 'l3', name: 'Bug Fixes',      phase: 'Launch',       start: '2025-05-10', end: '2025-05-25', progress: 0.3 },
  { id: 'l4', name: 'Release',        phase: 'Launch',       start: '2025-05-20', end: '2025-06-01', progress: 0.3 },
];

export const phases = [...new Set(ganttData.map((d) => d.phase))];

export const getId = (d: GanttTask) => d.id;
export const getName = (d: GanttTask) => d.name;
export const getPhase = (d: GanttTask) => d.phase;
export const getStart = (d: GanttTask) => new Date(d.start);
export const getEnd = (d: GanttTask) => new Date(d.end);
export const getProgress = (d: GanttTask) => d.progress;

export const timeDomain: [Date, Date] = [
  new Date(Math.min(...ganttData.map((d) => getStart(d).getTime()))),
  new Date(Math.max(...ganttData.map((d) => getEnd(d).getTime()))),
];

export function getDurationDays(d: GanttTask): number {
  const ms = getEnd(d).getTime() - getStart(d).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function toExportRows(): ExportRow[] {
  return ganttData.map((d) => ({
    Task: d.name,
    Phase: d.phase,
    Start: d.start,
    End: d.end,
    'Duration (days)': getDurationDays(d),
    'Progress (%)': Math.round(d.progress * 100),
  }));
}

export function fromExportRows(rows: ExportRow[]): GanttTask[] {
  if (!rows.length) return [];
  const nameKey = findStringColumn(rows, ['task', 'name', 'label', 'item', 'title']);
  const phaseKey = findColumn(rows, ['phase', 'group', 'category', 'stage', 'section'], v => typeof v === 'string');
  const startKey = findColumn(rows, ['start', 'begin', 'from', 'startdate', 'start date'], v => typeof v === 'string' || typeof v === 'number');
  const endKey = findColumn(rows, ['end', 'finish', 'to', 'enddate', 'end date'], v => typeof v === 'string' || typeof v === 'number');
  const progressKey = findColumn(rows, ['progress', 'progress (%)', 'completion'], v => typeof v === 'number');
  if (!startKey || !endKey) return [];
  return rows.map((row, i) => ({
    id: `task-${i}`,
    name: nameKey ? String(row[nameKey] ?? '') : '',
    phase: phaseKey ? String(row[phaseKey] ?? '') : '',
    start: String(row[startKey] ?? ''),
    end: String(row[endKey] ?? ''),
    progress: progressKey ? Number(row[progressKey] ?? 0) / 100 : 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : ganttData;
  return {
    ganttData: data,
    phases: [...new Set(data.map((d) => d.phase))],
    timeDomain: [
  new Date(Math.min(...data.map((d) => getStart(d).getTime()))),
  new Date(Math.max(...data.map((d) => getEnd(d).getTime()))),
],
  };
}
