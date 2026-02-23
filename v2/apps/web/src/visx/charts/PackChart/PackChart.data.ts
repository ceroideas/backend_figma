import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface PackDatum {
  name: string;
  value?: number;
  children?: PackDatum[];
}

/** @deprecated Use PackDatum instead */
export type PackNode = PackDatum;

export const packData: PackNode = {
  name: 'Tech Ecosystem',
  children: [
    {
      name: 'Frontend',
      children: [
        { name: 'React', value: 92 },
        { name: 'Vue', value: 78 },
        { name: 'Angular', value: 65 },
        { name: 'Svelte', value: 54 },
        { name: 'Next.js', value: 71 },
        { name: 'Astro', value: 48 },
      ],
    },
    {
      name: 'Backend',
      children: [
        { name: 'Node.js', value: 88 },
        { name: 'Python', value: 94 },
        { name: 'Go', value: 67 },
        { name: 'Rust', value: 52 },
        { name: 'Java', value: 76 },
        { name: 'C#', value: 63 },
      ],
    },
    {
      name: 'Data',
      children: [
        { name: 'PostgreSQL', value: 82 },
        { name: 'MongoDB', value: 74 },
        { name: 'Redis', value: 69 },
        { name: 'Elasticsearch', value: 58 },
        { name: 'MySQL', value: 79 },
      ],
    },
    {
      name: 'Mobile',
      children: [
        { name: 'React Native', value: 68 },
        { name: 'Flutter', value: 72 },
        { name: 'Swift', value: 61 },
        { name: 'Kotlin', value: 64 },
      ],
    },
  ],
};

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const category of packData.children ?? []) {
    for (const tech of category.children ?? []) {
      rows.push({
        Category: category.name,
        Technology: tech.name,
        Adoption: tech.value ?? 0,
      });
    }
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): PackNode {
  if (!rows.length) return { name: 'root', children: [] };
  const groupKey = findStringColumn(rows, ['group', 'category', 'parent', 'type']);
  const nameKey = findColumn(rows, ['name', 'label', 'item'], v => typeof v === 'string');
  const valueKey = findNumericColumn(rows, ['value', 'size', 'amount', 'count']);
  if (!nameKey) return { name: 'root', children: rows.map(r => ({ name: String(Object.values(r)[0] ?? ''), value: Number(Object.values(r).find(v => typeof v === 'number') ?? 0) })) };
  if (groupKey && groupKey !== nameKey) {
    const groups = new Map<string, PackNode[]>();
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
  const data = extRows ? fromExportRows(extRows) : packData;
  return {
    packData: data,
  };
}
