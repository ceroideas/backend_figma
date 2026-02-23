import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface DendroNode {
  name: string;
  children?: DendroNode[];
  value?: number;
}

/** D1 compliance alias */
export type DendrogramChartDatum = DendroNode;

export const dendrogramData: DendroNode = {
  name: 'Software Engineering',
  children: [
    {
      name: 'Frontend',
      children: [
        { name: 'React' },
        { name: 'Vue' },
        { name: 'Angular' },
        { name: 'Svelte' },
      ],
    },
    {
      name: 'Backend',
      children: [
        { name: 'Node.js' },
        { name: 'Python' },
        { name: 'Go' },
        { name: 'Rust' },
      ],
    },
    {
      name: 'Data',
      children: [
        { name: 'SQL' },
        { name: 'Spark' },
        { name: 'Pandas' },
        { name: 'R' },
      ],
    },
    {
      name: 'DevOps',
      children: [
        { name: 'Docker' },
        { name: 'K8s' },
        { name: 'Terraform' },
        { name: 'AWS' },
      ],
    },
  ],
};

/** Flatten the tree for export, including depth and parent info. */
export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];

  function walk(node: DendroNode, depth: number, parent: string) {
    rows.push({
      Name: node.name,
      Depth: depth,
      Parent: parent,
    });
    if (node.children) {
      for (const child of node.children) {
        walk(child, depth + 1, node.name);
      }
    }
  }

  walk(dendrogramData, 0, '');
  return rows;
}

export function fromExportRows(rows: ExportRow[]): DendroNode {
  if (!rows.length) return { name: 'root', children: [] };
  const groupKey = findStringColumn(rows, ['group', 'category', 'parent', 'type']);
  const nameKey = findColumn(rows, ['name', 'label', 'item'], v => typeof v === 'string');
  const valueKey = findNumericColumn(rows, ['value', 'size', 'amount', 'count']);
  if (!nameKey) return { name: 'root', children: rows.map(r => ({ name: String(Object.values(r)[0] ?? '') })) };
  if (groupKey && groupKey !== nameKey) {
    const groups = new Map<string, DendroNode[]>();
    for (const row of rows) {
      const g = String(row[groupKey] ?? 'Other');
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g)!.push({ name: String(row[nameKey] ?? '') });
    }
    return { name: 'root', children: Array.from(groups.entries()).map(([g, children]) => ({ name: g, children })) };
  }
  return { name: 'root', children: rows.map(r => ({ name: String(r[nameKey] ?? '') })) };
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : dendrogramData;
  return {
    dendrogramData: data,
  };
}
