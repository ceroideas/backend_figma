import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface SunburstDatum {
  name: string;
  value?: number;
  children?: SunburstDatum[];
}

/** @deprecated Use SunburstDatum instead */
export type SunburstNode = SunburstDatum;

export const sunburstData: SunburstDatum = {
  name: 'TechCorp Global',
  children: [
    {
      name: 'Engineering',
      children: [
        { name: 'Frontend Team', value: 45 },
        { name: 'Backend Team', value: 52 },
        { name: 'Mobile Team', value: 38 },
      ],
    },
    {
      name: 'Product',
      children: [
        { name: 'Design Team', value: 28 },
        { name: 'Research Team', value: 22 },
        { name: 'Strategy Team', value: 18 },
      ],
    },
    {
      name: 'Sales',
      children: [
        { name: 'Enterprise Team', value: 34 },
        { name: 'SMB Team', value: 41 },
      ],
    },
    {
      name: 'Operations',
      children: [
        { name: 'HR Team', value: 25 },
        { name: 'Finance Team', value: 20 },
        { name: 'Legal Team', value: 15 },
      ],
    },
  ],
};

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  if (sunburstData.children) {
    for (const dept of sunburstData.children) {
      if (dept.children) {
        for (const team of dept.children) {
          rows.push({
            Company: sunburstData.name,
            Department: dept.name,
            Team: team.name,
            Headcount: team.value ?? 0,
          });
        }
      }
    }
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): SunburstDatum {
  if (!rows.length) return { name: 'root', children: [] };
  const groupKey = findStringColumn(rows, ['group', 'category', 'parent', 'type']);
  const nameKey = findColumn(rows, ['name', 'label', 'item'], v => typeof v === 'string');
  const valueKey = findNumericColumn(rows, ['value', 'size', 'amount', 'count']);
  if (!nameKey) return { name: 'root', children: rows.map(r => ({ name: String(Object.values(r)[0] ?? ''), value: Number(Object.values(r).find(v => typeof v === 'number') ?? 0) })) };
  if (groupKey && groupKey !== nameKey) {
    const groups = new Map<string, SunburstDatum[]>();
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
  const data = extRows ? fromExportRows(extRows) : sunburstData;
  return {
    sunburstData: data,
  };
}
