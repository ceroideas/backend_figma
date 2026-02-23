import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface IcicleNode {
  name: string;
  value?: number;
  children?: IcicleNode[];
}

/** Datum alias for compliance — the hierarchical node is the datum type */
export type IcicleDatum = IcicleNode;

export const icicleData: IcicleNode = {
  name: 'Company Budget',
  children: [
    {
      name: 'Engineering',
      children: [
        { name: 'Frontend', value: 800000 },
        { name: 'Backend', value: 1200000 },
        { name: 'DevOps', value: 500000 },
        { name: 'QA', value: 400000 },
      ],
    },
    {
      name: 'Sales',
      children: [
        { name: 'Enterprise', value: 1500000 },
        { name: 'SMB', value: 700000 },
        { name: 'Partnerships', value: 300000 },
      ],
    },
    {
      name: 'Marketing',
      children: [
        { name: 'Digital', value: 600000 },
        { name: 'Content', value: 350000 },
        { name: 'Events', value: 250000 },
        { name: 'Brand', value: 200000 },
      ],
    },
    {
      name: 'Operations',
      children: [
        { name: 'HR', value: 400000 },
        { name: 'Finance', value: 300000 },
        { name: 'Legal', value: 200000 },
        { name: 'Facilities', value: 350000 },
      ],
    },
  ],
};

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  const flatten = (node: IcicleNode, depth: number, parent: string) => {
    rows.push({
      Name: node.name,
      Depth: depth,
      Parent: parent,
      Value: node.value ?? '',
    });
    if (node.children) {
      for (const child of node.children) {
        flatten(child, depth + 1, node.name);
      }
    }
  };
  flatten(icicleData, 0, '');
  return rows;
}

export function fromExportRows(rows: ExportRow[]): IcicleNode {
  if (!rows.length) return { name: 'root', children: [] };
  const groupKey = findStringColumn(rows, ['group', 'category', 'parent', 'type']);
  const nameKey = findColumn(rows, ['name', 'label', 'item'], v => typeof v === 'string');
  const valueKey = findNumericColumn(rows, ['value', 'size', 'amount', 'count']);
  if (!nameKey) return { name: 'root', children: rows.map(r => ({ name: String(Object.values(r)[0] ?? ''), value: Number(Object.values(r).find(v => typeof v === 'number') ?? 0) })) };
  if (groupKey && groupKey !== nameKey) {
    const groups = new Map<string, IcicleNode[]>();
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
  const data = extRows ? fromExportRows(extRows) : icicleData;
  return {
    icicleData: data,
  };
}
