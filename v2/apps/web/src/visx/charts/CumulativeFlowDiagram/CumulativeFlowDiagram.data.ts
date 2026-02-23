import type { ExportRow } from '@core/types';
import { findNumericColumn, findStringColumn } from '@core/data';

export interface CumulativeFlowDatum {
  date: string;
  done: number;
  review: number;
  inProgress: number;
  todo: number;
}

export type FlowStateKey = 'done' | 'review' | 'inProgress' | 'todo';
export const flowStateKeys: FlowStateKey[] = ['done', 'review', 'inProgress', 'todo'];

export const getDate = (d: CumulativeFlowDatum) => d.date;
export const getDone = (d: CumulativeFlowDatum) => d.done;
export const getReview = (d: CumulativeFlowDatum) => d.review;
export const getInProgress = (d: CumulativeFlowDatum) => d.inProgress;
export const getTodo = (d: CumulativeFlowDatum) => d.todo;

const cfdData: CumulativeFlowDatum[] = [
  { date: 'Week 1',  done: 0,  review: 2,  inProgress: 5,  todo: 40 },
  { date: 'Week 2',  done: 3,  review: 3,  inProgress: 6,  todo: 40 },
  { date: 'Week 3',  done: 8,  review: 4,  inProgress: 7,  todo: 40 },
  { date: 'Week 4',  done: 14, review: 3,  inProgress: 6,  todo: 42 },
  { date: 'Week 5',  done: 20, review: 4,  inProgress: 7,  todo: 42 },
  { date: 'Week 6',  done: 26, review: 3,  inProgress: 5,  todo: 44 },
  { date: 'Week 7',  done: 32, review: 4,  inProgress: 6,  todo: 44 },
  { date: 'Week 8',  done: 38, review: 3,  inProgress: 7,  todo: 44 },
  { date: 'Week 9',  done: 43, review: 4,  inProgress: 5,  todo: 44 },
  { date: 'Week 10', done: 48, review: 3,  inProgress: 6,  todo: 45 },
  { date: 'Week 11', done: 54, review: 4,  inProgress: 5,  todo: 45 },
  { date: 'Week 12', done: 59, review: 3,  inProgress: 6,  todo: 45 },
  { date: 'Week 13', done: 64, review: 4,  inProgress: 5,  todo: 45 },
  { date: 'Week 14', done: 68, review: 3,  inProgress: 7,  todo: 45 },
  { date: 'Week 15', done: 73, review: 4,  inProgress: 5,  todo: 45 },
  { date: 'Week 16', done: 78, review: 3,  inProgress: 4,  todo: 45 },
  { date: 'Week 17', done: 82, review: 3,  inProgress: 5,  todo: 45 },
  { date: 'Week 18', done: 86, review: 2,  inProgress: 4,  todo: 45 },
  { date: 'Week 19', done: 90, review: 2,  inProgress: 3,  todo: 45 },
  { date: 'Week 20', done: 93, review: 1,  inProgress: 2,  todo: 45 },
];

export const flowStateLabels: Record<FlowStateKey, string> = {
  done: 'Done',
  review: 'In Review',
  inProgress: 'In Progress',
  todo: 'To Do',
};

export const yMax = Math.max(
  ...cfdData.map(d => d.done + d.review + d.inProgress + d.todo),
);

export function toExportRows(): ExportRow[] {
  return cfdData.map(d => ({
    Date: d.date,
    Done: d.done,
    'In Review': d.review,
    'In Progress': d.inProgress,
    'To Do': d.todo,
  }));
}

export function fromExportRows(rows: ExportRow[]): CumulativeFlowDatum[] {
  if (!rows.length) return [];
  const dateKey = findStringColumn(rows, ['date', 'Date', 'day', 'week', 'Week']);
  const doneKey = findNumericColumn(rows, ['done', 'Done', 'completed']);
  const reviewKey = findNumericColumn(rows, ['review', 'In Review', 'in_review']);
  const inProgressKey = findNumericColumn(rows, ['inProgress', 'In Progress', 'in_progress', 'wip']);
  const todoKey = findNumericColumn(rows, ['todo', 'To Do', 'backlog']);
  if (!doneKey) return [];
  return rows.map((row, i) => ({
    date: dateKey ? String(row[dateKey] ?? '') : `Week ${i + 1}`,
    done: Number(row[doneKey] ?? 0) || 0,
    review: reviewKey ? Number(row[reviewKey] ?? 0) || 0 : 0,
    inProgress: inProgressKey ? Number(row[inProgressKey] ?? 0) || 0 : 0,
    todo: todoKey ? Number(row[todoKey] ?? 0) || 0 : 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : cfdData;
  if (!data.length) return { data: cfdData, yMax };
  return {
    data,
    yMax: Math.max(...data.map(d => d.done + d.review + d.inProgress + d.todo)),
  };
}
