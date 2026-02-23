import type { DataShapeSchema } from '../types';
import { cleanNumericString } from '../dates';

/* ── Chord Matrix Builder ────────────────────────────────────── */

function buildChordMatrix(rows: Record<string, unknown>[]): { rows: Record<string, unknown>[]; chordEntities: string[]; chordMatrix: number[][] } {
  const entitySet = new Set<string>();
  for (const row of rows) {
    entitySet.add(String(row.source ?? ''));
    entitySet.add(String(row.target ?? ''));
  }
  const entities = Array.from(entitySet);
  const indexMap = new Map(entities.map((e, i) => [e, i]));
  const n = entities.length;

  const matrix: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  for (const row of rows) {
    const si = indexMap.get(String(row.source ?? ''));
    const ti = indexMap.get(String(row.target ?? ''));
    if (si !== undefined && ti !== undefined) {
      matrix[si][ti] += Number(row.value ?? 0);
    }
  }

  return { rows: rows.map(r => ({ ...r })), chordEntities: entities, chordMatrix: matrix };
}

/* ── Waterfall Cumulative ────────────────────────────────────── */

function processWaterfall(rows: Record<string, unknown>[]): Record<string, unknown>[] {
  let cumulative = 0;

  return rows.map((row, i) => {
    const rawValue = row.value ?? 0;
    const value = Number(typeof rawValue === 'string' ? cleanNumericString(rawValue) : rawValue);
    const isTotal = i === 0 || i === rows.length - 1;

    if (isTotal) {
      const start = 0;
      const end = value;
      cumulative = value;
      return { ...row, start, end, isTotal: true };
    }

    const start = cumulative;
    const end = cumulative + value;
    cumulative = end;
    return { ...row, start, end, isTotal: false };
  });
}

/* ── Dispatcher ──────────────────────────────────────────────── */

export function postProcess(
  processor: 'chord' | 'waterfall',
  rows: Record<string, unknown>[],
  _schema: DataShapeSchema,
  _dynamicKeys?: string[],
): { rows: Record<string, unknown>[]; chordEntities?: string[]; chordMatrix?: number[][] } {
  switch (processor) {
    case 'chord':
      return buildChordMatrix(rows);
    case 'waterfall':
      return { rows: processWaterfall(rows) };
    default:
      return { rows };
  }
}
