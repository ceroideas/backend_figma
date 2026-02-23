/**
 * Reshaping transforms — unpivot, sort, filter.
 */

import type { ExportRow } from '../../types/chart';
import type { UnpivotSpec, SortSpec, FilterSpec } from './types';

export function unpivot(rows: ExportRow[], spec: UnpivotSpec): ExportRow[] {
  const nameCol = spec.nameColumn ?? 'series';
  const valueCol = spec.valueColumn ?? 'value';
  const idSet = new Set(spec.idColumns);
  const result: ExportRow[] = [];

  for (const row of rows) {
    const idValues: ExportRow = {};
    for (const col of spec.idColumns) {
      idValues[col] = row[col];
    }
    for (const [key, val] of Object.entries(row)) {
      if (idSet.has(key)) continue;
      result.push({ ...idValues, [nameCol]: key, [valueCol]: val });
    }
  }
  return result;
}

export function sortRows(rows: ExportRow[], specs: SortSpec[]): ExportRow[] {
  const sorted = [...rows];
  sorted.sort((a, b) => {
    for (const spec of specs) {
      const av = a[spec.key];
      const bv = b[spec.key];
      let cmp: number;
      if (typeof av === 'number' && typeof bv === 'number') {
        cmp = av - bv;
      } else {
        cmp = String(av ?? '').localeCompare(String(bv ?? ''));
      }
      if (cmp !== 0) return spec.direction === 'desc' ? -cmp : cmp;
    }
    return 0;
  });
  return sorted;
}

export function filterRows(rows: ExportRow[], specs: FilterSpec[]): ExportRow[] {
  return rows.filter(row => {
    return specs.every(spec => {
      const v = row[spec.key];
      switch (spec.op) {
        case 'eq': return v === spec.value;
        case 'neq': return v !== spec.value;
        case 'gt': return Number(v) > Number(spec.value);
        case 'gte': return Number(v) >= Number(spec.value);
        case 'lt': return Number(v) < Number(spec.value);
        case 'lte': return Number(v) <= Number(spec.value);
        case 'contains': return String(v ?? '').toLowerCase().includes(String(spec.value).toLowerCase());
        case 'in': return Array.isArray(spec.value) && spec.value.includes(v);
        case 'notNull': return v != null && v !== '';
      }
    });
  });
}
