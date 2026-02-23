import type { ExportRow } from '@core/types';
import { findStringColumn } from '@core/data';

export interface SwotDatum {
  quadrant: string;
  item: string;
}

export interface SwotData {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export const swotData: SwotData = {
  strengths: [
    'Strong brand recognition',
    'Proprietary technology',
    'Experienced leadership',
    'High customer retention',
  ],
  weaknesses: [
    'Limited global presence',
    'High operational costs',
    'Ageing infrastructure',
    'Talent retention challenges',
  ],
  opportunities: [
    'Emerging market expansion',
    'AI and automation adoption',
    'Strategic partnerships',
    'Sustainability initiatives',
  ],
  threats: [
    'Intense competition',
    'Regulatory changes',
    'Economic downturn risk',
    'Cybersecurity threats',
  ],
};

export const quadrants = [
  { key: 'strengths' as const, label: 'Strengths', row: 0, col: 0 },
  { key: 'weaknesses' as const, label: 'Weaknesses', row: 0, col: 1 },
  { key: 'opportunities' as const, label: 'Opportunities', row: 1, col: 0 },
  { key: 'threats' as const, label: 'Threats', row: 1, col: 1 },
];

export const getQuadrant = (d: SwotDatum) => d.quadrant;
export const getItem = (d: SwotDatum) => d.item;

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  for (const q of quadrants) {
    for (const item of swotData[q.key]) {
      rows.push({ Quadrant: q.label, Item: item });
    }
  }
  return rows;
}

export function fromExportRows(rows: ExportRow[]): SwotData {
  if (!rows.length) return { strengths: [], weaknesses: [], opportunities: [], threats: [] };
  const catCol = findStringColumn(rows, ['quadrant', 'category', 'type', 'section']);
  const itemCol = findStringColumn(rows, ['item', 'text', 'description', 'name', 'label']);
  const keys = Object.keys(rows[0]);
  const catKey = catCol ?? keys[0];
  const itemKey = itemCol ?? keys.find(k => k !== catKey) ?? keys[0];

  const result: Record<string, string[]> = {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: [],
  };

  for (const row of rows) {
    const cat = String(row[catKey] ?? '').toLowerCase().replace(/\s+/g, '');
    const text = String(row[itemKey] ?? '');
    // Match to known quadrant keys
    const matchedKey = ['strengths', 'weaknesses', 'opportunities', 'threats'].find(
      k => cat.startsWith(k.slice(0, 4)) || k.startsWith(cat.slice(0, 4))
    );
    if (matchedKey) {
      result[matchedKey].push(text);
    }
  }
  return result as unknown as SwotData;
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : swotData;
  return {
    swotData: data,
    quadrants,
  };
}
