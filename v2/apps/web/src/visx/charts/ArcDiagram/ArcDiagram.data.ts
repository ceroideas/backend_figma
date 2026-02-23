import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface ArcDiagramDatum {
  id: string;
  label: string;
  group: number;
}

export type ArcNode = ArcDiagramDatum;

export interface ArcLink {
  source: string;
  target: string;
  weight: number;
}

/** Group mapping: 0 = Engineering, 1 = Design, 2 = Product */
export const groupLabels = ['Engineering', 'Design', 'Product'] as const;

export const arcDiagramData: ArcDiagramDatum[] = [
  { id: 'alice', label: 'Alice', group: 0 },
  { id: 'bob', label: 'Bob', group: 0 },
  { id: 'carol', label: 'Carol', group: 0 },
  { id: 'dave', label: 'Dave', group: 0 },
  { id: 'eve', label: 'Eve', group: 1 },
  { id: 'frank', label: 'Frank', group: 1 },
  { id: 'grace', label: 'Grace', group: 1 },
  { id: 'heidi', label: 'Heidi', group: 1 },
  { id: 'ivan', label: 'Ivan', group: 2 },
  { id: 'judy', label: 'Judy', group: 2 },
  { id: 'karl', label: 'Karl', group: 2 },
  { id: 'liam', label: 'Liam', group: 2 },
];

export const arcNodes = arcDiagramData;

export const arcLinks: ArcLink[] = [
  // Engineering internal
  { source: 'alice', target: 'bob', weight: 5 },
  { source: 'alice', target: 'carol', weight: 3 },
  { source: 'bob', target: 'dave', weight: 4 },
  { source: 'carol', target: 'dave', weight: 2 },
  // Design internal
  { source: 'eve', target: 'frank', weight: 4 },
  { source: 'eve', target: 'grace', weight: 3 },
  { source: 'frank', target: 'heidi', weight: 2 },
  { source: 'grace', target: 'heidi', weight: 5 },
  // Product internal
  { source: 'ivan', target: 'judy', weight: 3 },
  { source: 'ivan', target: 'karl', weight: 2 },
  { source: 'judy', target: 'liam', weight: 4 },
  { source: 'karl', target: 'liam', weight: 1 },
  // Cross-team collaborations
  { source: 'alice', target: 'eve', weight: 3 },
  { source: 'bob', target: 'frank', weight: 2 },
  { source: 'carol', target: 'ivan', weight: 1 },
  { source: 'dave', target: 'judy', weight: 2 },
  { source: 'eve', target: 'ivan', weight: 4 },
  { source: 'frank', target: 'karl', weight: 1 },
  { source: 'grace', target: 'judy', weight: 3 },
  { source: 'heidi', target: 'liam', weight: 2 },
];

export const getNodeLabel = (d: ArcNode) => d.label;
export const getNodeGroup = (d: ArcNode) => d.group;
export const getLinkWeight = (d: ArcLink) => d.weight;

export function toExportRows(): ExportRow[] {
  return arcLinks.map((d) => ({
    Source: d.source,
    Target: d.target,
    Weight: d.weight,
  }));
}

export function fromExportRows(rows: ExportRow[]): { nodes: ArcNode[], links: ArcLink[] } {
  if (!rows.length) return { nodes: [], links: [] };
  const sourceKey = findStringColumn(rows, ['source', 'from', 'from segment', 'from stage']);
  const targetKey = findColumn(rows, ['target', 'to', 'to segment', 'to stage'], v => typeof v === 'string');
  const valueKey = findNumericColumn(rows, ['value', 'weight', 'amount', 'users', 'count']);
  if (!sourceKey || !targetKey) return { nodes: [], links: [] };
  const nodeSet = new Set<string>();
  const links: ArcLink[] = rows.map(row => {
    const s = String(row[sourceKey] ?? '');
    const t = String(row[targetKey] ?? '');
    nodeSet.add(s);
    nodeSet.add(t);
    return { source: s, target: t, weight: valueKey ? Number(row[valueKey] ?? 0) || 0 : 1 };
  });
  const nodes = Array.from(nodeSet).map((id, i) => ({ id, label: id, group: 0 } as ArcNode));
  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const { nodes, links } = fromExportRows(extRows);
    return { arcNodes: nodes, arcLinks: links };
  }
  return { arcNodes, arcLinks };
}
