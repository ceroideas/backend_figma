import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface DuPontDatum {
  id: string;
  label: string;
  value: string;
  formula?: string;
  level: number;
  /** Normalised position [0, 1] */
  nx: number;
  ny: number;
}

/** @deprecated Use DuPontDatum instead */
export type DuPontNode = DuPontDatum;

export interface DuPontLink {
  sourceId: string;
  targetId: string;
}

export const getLabel = (d: DuPontDatum) => d.label;
export const getValue = (d: DuPontDatum) => d.value;

export const dupontData: DuPontDatum[] = [
  { id: 'roe', label: 'ROE', value: '22.5%', level: 0, nx: 0.05, ny: 0.5 },
  { id: 'roa', label: 'ROA', value: '9.0%', formula: 'Margin \u00d7 Turnover', level: 1, nx: 0.38, ny: 0.28 },
  { id: 'multiplier', label: 'Equity Multiplier', value: '2.5x', formula: 'Assets / Equity', level: 1, nx: 0.38, ny: 0.72 },
  { id: 'margin', label: 'Net Margin', value: '6.0%', formula: 'Net Income / Revenue', level: 2, nx: 0.72, ny: 0.15 },
  { id: 'turnover', label: 'Asset Turnover', value: '1.5x', formula: 'Revenue / Assets', level: 2, nx: 0.72, ny: 0.42 },
];

export const dupontLinks: DuPontLink[] = [
  { sourceId: 'roe', targetId: 'roa' },
  { sourceId: 'roe', targetId: 'multiplier' },
  { sourceId: 'roa', targetId: 'margin' },
  { sourceId: 'roa', targetId: 'turnover' },
];

/** @deprecated Use dupontData instead */
export const dupontNodes = dupontData;

export const nodeById = new Map(dupontData.map((n) => [n.id, n]));

export function toExportRows(): ExportRow[] {
  return dupontData.map((n) => ({
    Component: n.label,
    Value: n.value,
    Formula: n.formula ?? '\u2014',
    Level: n.level,
  }));
}

export function fromExportRows(rows: ExportRow[]): { nodes: DuPontDatum[], links: DuPontLink[] } {
  if (!rows.length) return { nodes: [], links: [] };
  const labelKey = findStringColumn(rows, ['component', 'label', 'name']);
  const valueKey = findColumn(rows, ['value'], v => typeof v === 'string' || typeof v === 'number');
  const formulaKey = findColumn(rows, ['formula'], v => typeof v === 'string');
  const levelKey = findNumericColumn(rows, ['level']);

  if (!labelKey) return { nodes: [], links: [] };

  const nodes: DuPontDatum[] = rows.map((row, i) => {
    const count = rows.length;
    return {
      id: String(row[labelKey] ?? `node-${i}`).toLowerCase().replace(/\s+/g, '-'),
      label: String(row[labelKey] ?? ''),
      value: valueKey ? String(row[valueKey] ?? '') : '',
      formula: formulaKey ? String(row[formulaKey] ?? '') : undefined,
      level: levelKey ? Number(row[levelKey] ?? 0) || 0 : 0,
      nx: (i + 1) / (count + 1),
      ny: 0.5,
    };
  });

  // Build links between levels: each node at level N links to nodes at level N-1
  const links: DuPontLink[] = [];
  for (const node of nodes) {
    if (node.level > 0) {
      const parent = nodes.find(n => n.level === node.level - 1);
      if (parent) {
        links.push({ sourceId: parent.id, targetId: node.id });
      }
    }
  }

  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const parsed = fromExportRows(extRows);
    const nodes = parsed.nodes;
    const links = parsed.links;
    return {
      dupontNodes: nodes,
      dupontLinks: links,
      nodeById: new Map(nodes.map((n) => [n.id, n])),
    };
  }
  return {
    dupontNodes: dupontData,
    dupontLinks,
    nodeById: new Map(dupontData.map((n) => [n.id, n])),
  };
}
