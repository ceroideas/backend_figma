/**
 * Aggregation transforms — groupBy, pivot, topN.
 */

import type { ExportRow } from '../../types/chart';
import type { AggFn, GroupBySpec, PivotSpec, TopNSpec } from './types';

export function aggregate(values: number[], fn: AggFn): number {
  if (values.length === 0) return NaN;
  switch (fn) {
    case 'sum': return values.reduce((a, b) => a + b, 0);
    case 'count': return values.length;
    case 'avg': return values.reduce((a, b) => a + b, 0) / values.length;
    case 'min': return values.reduce((a, b) => Math.min(a, b), Infinity);
    case 'max': return values.reduce((a, b) => Math.max(a, b), -Infinity);
    case 'median': {
      const sorted = [...values].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    }
    case 'first': return values[0];
    case 'last': return values[values.length - 1];
  }
}

export function groupBy(rows: ExportRow[], spec: GroupBySpec): ExportRow[] {
  const groups = new Map<string, ExportRow[]>();

  for (const row of rows) {
    const groupKey = spec.keys.map(k => String(row[k] ?? '')).join('\x00');
    let group = groups.get(groupKey);
    if (!group) {
      group = [];
      groups.set(groupKey, group);
    }
    group.push(row);
  }

  const result: ExportRow[] = [];
  for (const [, groupRows] of groups) {
    const out: ExportRow = {};
    for (const k of spec.keys) {
      out[k] = groupRows[0][k];
    }
    for (const [col, fn] of Object.entries(spec.aggregations)) {
      const values = groupRows.map(r => Number(r[col])).filter(v => !isNaN(v));
      out[col] = aggregate(values, fn);
    }
    result.push(out);
  }

  return result;
}

export function pivot(rows: ExportRow[], spec: PivotSpec): ExportRow[] {
  const fn = spec.aggFn ?? 'sum';
  const rowGroups = new Map<string, Map<string, number[]>>();
  const allCols = new Set<string>();

  for (const row of rows) {
    const rk = String(row[spec.rowKey] ?? '');
    const ck = String(row[spec.colKey] ?? '');
    const val = Number(row[spec.valueKey]);
    allCols.add(ck);

    let colMap = rowGroups.get(rk);
    if (!colMap) {
      colMap = new Map();
      rowGroups.set(rk, colMap);
    }
    let vals = colMap.get(ck);
    if (!vals) {
      vals = [];
      colMap.set(ck, vals);
    }
    if (!isNaN(val)) vals.push(val);
  }

  const result: ExportRow[] = [];
  for (const [rk, colMap] of rowGroups) {
    const out: ExportRow = { [spec.rowKey]: rk };
    for (const col of allCols) {
      const vals = colMap.get(col) ?? [];
      out[col] = vals.length > 0 ? aggregate(vals, fn) : 0;
    }
    result.push(out);
  }
  return result;
}

export function topN(rows: ExportRow[], spec: TopNSpec): ExportRow[] {
  if (spec.groupBy) {
    const groups = new Map<string, ExportRow[]>();
    for (const row of rows) {
      const gk = String(row[spec.groupBy] ?? '');
      let g = groups.get(gk);
      if (!g) { g = []; groups.set(gk, g); }
      g.push(row);
    }
    const result: ExportRow[] = [];
    for (const [, g] of groups) {
      const sorted = [...g].sort((a, b) => {
        const av = Number(a[spec.key]);
        const bv = Number(b[spec.key]);
        if (isNaN(av) && isNaN(bv)) return 0;
        if (isNaN(av)) return 1;
        if (isNaN(bv)) return -1;
        const diff = bv - av;
        return spec.direction === 'bottom' ? -diff : diff;
      });
      result.push(...sorted.slice(0, spec.n));
    }
    return result;
  }

  const sorted = [...rows].sort((a, b) => {
    const av = Number(a[spec.key]);
    const bv = Number(b[spec.key]);
    if (isNaN(av) && isNaN(bv)) return 0;
    if (isNaN(av)) return 1;
    if (isNaN(bv)) return -1;
    const diff = bv - av;
    return spec.direction === 'bottom' ? -diff : diff;
  });
  return sorted.slice(0, spec.n);
}
