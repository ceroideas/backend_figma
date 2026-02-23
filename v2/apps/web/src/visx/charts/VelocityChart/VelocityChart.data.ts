import type { ExportRow } from '@core/types';
import { findNumericColumn, findStringColumn } from '@core/data';

export interface VelocityDatum {
  sprint: string;
  completed: number;
  committed: number;
}

export const getSprint = (d: VelocityDatum) => d.sprint;
export const getCompleted = (d: VelocityDatum) => d.completed;
export const getCommitted = (d: VelocityDatum) => d.committed;

const velocityData: VelocityDatum[] = [
  { sprint: 'Sprint 8',  completed: 42, committed: 45 },
  { sprint: 'Sprint 9',  completed: 38, committed: 42 },
  { sprint: 'Sprint 10', completed: 47, committed: 48 },
  { sprint: 'Sprint 11', completed: 35, committed: 50 },
  { sprint: 'Sprint 12', completed: 52, committed: 52 },
  { sprint: 'Sprint 13', completed: 44, committed: 46 },
  { sprint: 'Sprint 14', completed: 49, committed: 50 },
  { sprint: 'Sprint 15', completed: 41, committed: 48 },
  { sprint: 'Sprint 16', completed: 50, committed: 52 },
  { sprint: 'Sprint 17', completed: 46, committed: 47 },
];

export function computeRollingAvg(data: VelocityDatum[], window = 3): (number | null)[] {
  return data.map((_, i) => {
    if (i < window - 1) return null;
    let sum = 0;
    for (let j = i - window + 1; j <= i; j++) {
      sum += data[j].completed;
    }
    return sum / window;
  });
}

export const yMax = Math.max(...velocityData.flatMap(d => [d.completed, d.committed]));

export function toExportRows(): ExportRow[] {
  const avgs = computeRollingAvg(velocityData);
  return velocityData.map((d, i) => ({
    Sprint: d.sprint,
    Completed: d.completed,
    Committed: d.committed,
    'Rolling Avg': avgs[i] != null ? Math.round(avgs[i]!) : '',
  }));
}

export function fromExportRows(rows: ExportRow[]): VelocityDatum[] {
  if (!rows.length) return [];
  const sprintKey = findStringColumn(rows, ['sprint', 'Sprint', 'iteration', 'sprint_name']);
  const completedKey = findNumericColumn(rows, ['completed', 'Completed', 'velocity', 'done']);
  const committedKey = findNumericColumn(rows, ['committed', 'Committed', 'planned', 'capacity']);
  if (!completedKey) return [];
  return rows.map((row, i) => ({
    sprint: sprintKey ? String(row[sprintKey] ?? '') : `Sprint ${i + 1}`,
    completed: Number(row[completedKey] ?? 0) || 0,
    committed: committedKey ? Number(row[committedKey] ?? 0) || 0 : 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : velocityData;
  if (!data.length) return { data: velocityData, yMax, rollingAvg: computeRollingAvg(velocityData) };
  return {
    data,
    yMax: Math.max(...data.flatMap(d => [d.completed, d.committed])),
    rollingAvg: computeRollingAvg(data),
  };
}
