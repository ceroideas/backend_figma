/**
 * Enrichment transforms — calculated columns, window functions, binning.
 */

import type { ExportRow } from '../../types/chart';
import type { CalculatedColumnSpec, WindowSpec, BinSpec } from './types';

export function addCalculatedColumns(rows: ExportRow[], specs: CalculatedColumnSpec[]): ExportRow[] {
  return rows.map((row, i) => {
    const out = { ...row };
    for (const spec of specs) {
      out[spec.name] = spec.fn(row, i, rows) as string | number;
    }
    return out;
  });
}

/**
 * Apply a window function to a group of rows (indices into result array).
 */
function applyWindowFn(
  result: ExportRow[],
  indices: number[],
  values: number[],
  spec: WindowSpec,
): void {
  const groupValues = indices.map(i => values[i]);

  switch (spec.fn) {
    case 'cumsum': {
      let sum = 0;
      for (let j = 0; j < indices.length; j++) {
        sum += groupValues[j];
        result[indices[j]][spec.outputKey] = sum;
      }
      break;
    }
    case 'pctOfTotal': {
      const total = groupValues.reduce((a, b) => a + b, 0);
      for (let j = 0; j < indices.length; j++) {
        result[indices[j]][spec.outputKey] = total !== 0 ? (groupValues[j] / total) * 100 : 0;
      }
      break;
    }
    case 'movingAvg': {
      const w = spec.windowSize ?? 3;
      for (let j = 0; j < indices.length; j++) {
        const start = Math.max(0, j - w + 1);
        const window = groupValues.slice(start, j + 1);
        result[indices[j]][spec.outputKey] = window.reduce((a, b) => a + b, 0) / window.length;
      }
      break;
    }
    case 'rank': {
      const indexed = groupValues.map((v, j) => ({ v, j }));
      indexed.sort((a, b) => b.v - a.v);
      let currentRank = 1;
      for (let j = 0; j < indexed.length; j++) {
        // Standard competition ranking: ties get same rank, next rank is skipped
        if (j > 0 && indexed[j].v !== indexed[j - 1].v) {
          currentRank = j + 1;
        }
        result[indices[indexed[j].j]][spec.outputKey] = currentRank;
      }
      break;
    }
    case 'normalize': {
      const min = groupValues.reduce((a, b) => Math.min(a, b), Infinity);
      const max = groupValues.reduce((a, b) => Math.max(a, b), -Infinity);
      const range = max - min || 1;
      for (let j = 0; j < indices.length; j++) {
        result[indices[j]][spec.outputKey] = (groupValues[j] - min) / range;
      }
      break;
    }
  }
}

export function addWindowColumns(rows: ExportRow[], specs: WindowSpec[]): ExportRow[] {
  let result = rows.map(r => ({ ...r }));

  for (const spec of specs) {
    const values = result.map(r => { const n = Number(r[spec.key]); return isFinite(n) ? n : 0; });

    if (spec.partitionBy) {
      // Group rows by partitionBy key, apply window within each group
      const groups = new Map<string, number[]>();
      for (let i = 0; i < result.length; i++) {
        const gk = String(result[i][spec.partitionBy] ?? '');
        let g = groups.get(gk);
        if (!g) { g = []; groups.set(gk, g); }
        g.push(i);
      }
      for (const [, indices] of groups) {
        applyWindowFn(result, indices, values, spec);
      }
    } else {
      // Apply to all rows as a single group
      const indices = result.map((_, i) => i);
      applyWindowFn(result, indices, values, spec);
    }
  }

  return result;
}

export function binColumn(rows: ExportRow[], spec: BinSpec): ExportRow[] {
  const values = rows.map(r => Number(r[spec.key])).filter(v => !isNaN(v));
  if (values.length === 0) return rows;

  const min = values.reduce((a, b) => Math.min(a, b), Infinity);
  const max = values.reduce((a, b) => Math.max(a, b), -Infinity);
  const binWidth = (max - min) / spec.bins || 1;

  return rows.map(row => {
    const v = Number(row[spec.key]);
    if (isNaN(v)) return { ...row, [spec.outputKey]: '' as string };
    const bin = Math.min(Math.floor((v - min) / binWidth), spec.bins - 1);
    const binStart = min + bin * binWidth;
    const binEnd = binStart + binWidth;
    return { ...row, [spec.outputKey]: `${binStart.toFixed(1)}-${binEnd.toFixed(1)}` };
  });
}
