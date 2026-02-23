import datasets from '../../core/data/datasets.json';
import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface TreemapDatum {
  name: string;
  value?: number;
  children?: TreemapDatum[];
}

/** @deprecated Use TreemapDatum instead */
export type TreeNode = TreemapDatum;

const raw = datasets.hierarchical.techStack;

export const treemapData: TreemapDatum = raw;

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const group of raw.children) {
    for (const child of group.children) {
      rows.push({
        Group: group.name,
        Name: child.name,
        Value: child.value,
      });
    }
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): TreemapDatum {
  if (!rows.length) return { name: 'root', children: [] };
  const groupKey = findStringColumn(rows, ['group', 'category', 'parent', 'type']);
  const nameKey = findColumn(rows, ['name', 'label', 'item'], v => typeof v === 'string');
  const valueKey = findNumericColumn(rows, ['value', 'size', 'amount', 'count']);
  if (!nameKey) return { name: 'root', children: rows.map(r => ({ name: String(Object.values(r)[0] ?? ''), value: Number(Object.values(r).find(v => typeof v === 'number') ?? 0) })) };
  if (groupKey && groupKey !== nameKey) {
    const groups = new Map<string, TreemapDatum[]>();
    for (const row of rows) {
      const g = String(row[groupKey] ?? 'Other');
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g)!.push({ name: String(row[nameKey] ?? ''), value: valueKey ? Number(row[valueKey] ?? 0) || 0 : 1 });
    }
    return { name: 'root', children: Array.from(groups.entries()).map(([g, children]) => ({ name: g, children })) };
  }
  return { name: 'root', children: rows.map(r => ({ name: String(r[nameKey] ?? ''), value: valueKey ? Number(r[valueKey] ?? 0) || 0 : 1 })) };
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : treemapData;
  return {
    treemapData: data,
  };
}
