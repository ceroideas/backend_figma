import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface ActivityDatum {
  name: string;
  value: number;
  type: 'primary' | 'support';
}

export const primaryActivities: ActivityDatum[] = [
  { name: 'Inbound\nLogistics', value: 12, type: 'primary' },
  { name: 'Operations', value: 28, type: 'primary' },
  { name: 'Outbound\nLogistics', value: 15, type: 'primary' },
  { name: 'Marketing\n& Sales', value: 25, type: 'primary' },
  { name: 'Service', value: 20, type: 'primary' },
];

export const supportActivities: ActivityDatum[] = [
  { name: 'Firm Infrastructure', value: 8, type: 'support' },
  { name: 'Human Resource Management', value: 12, type: 'support' },
  { name: 'Technology Development', value: 15, type: 'support' },
  { name: 'Procurement', value: 10, type: 'support' },
];

export const valueChainData: ActivityDatum[] = [...primaryActivities, ...supportActivities];

export const getName = (d: ActivityDatum) => d.name;
export const getValue = (d: ActivityDatum) => d.value;
export const getType = (d: ActivityDatum) => d.type;

export function toExportRows(): ExportRow[] {
  return [...primaryActivities, ...supportActivities].map((d) => ({
    Activity: d.name.replace(/\n/g, ' '),
    'Value (%)': d.value,
    Type: d.type,
  }));
}

export function fromExportRows(rows: ExportRow[]): ActivityDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['name', 'label', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['value', 'value (%)', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    name: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,
    type: '' as any,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const all = fromExportRows(extRows);
    // Attempt to split by type column
    const typeKey = Object.keys(extRows[0] ?? {}).find(k => k.toLowerCase() === 'type');
    let primary: ActivityDatum[];
    let support: ActivityDatum[];
    if (typeKey) {
      primary = [];
      support = [];
      all.forEach((d, i) => {
        const t = String(extRows[i]?.[typeKey] ?? '').toLowerCase();
        if (t === 'support') {
          support.push({ ...d, type: 'support' });
        } else {
          primary.push({ ...d, type: 'primary' });
        }
      });
    } else {
      // No type column: treat all as primary
      primary = all.map(d => ({ ...d, type: 'primary' as const }));
      support = [];
    }
    return { primaryActivities: primary, supportActivities: support };
  }
  return { primaryActivities, supportActivities };
}
