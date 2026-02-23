import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface ForceNode {
  id: string;
  label: string;
  group: number;
  x: number;
  y: number;
}

/** D1 compliance alias */
export type ForceGraphDatum = ForceNode;

export interface ForceEdge {
  source: string;
  target: string;
}

/**
 * Pre-computed positions for a small social network.
 * 12 nodes, 3 groups, arranged in a force-like layout (manually tuned).
 * Coordinates are in 0-1 space.
 */
export const nodes: ForceNode[] = [
  // Group 0 — Friends cluster (top-left)
  { id: 'alice',   label: 'Alice',   group: 0, x: 0.20, y: 0.22 },
  { id: 'bob',     label: 'Bob',     group: 0, x: 0.12, y: 0.38 },
  { id: 'carol',   label: 'Carol',   group: 0, x: 0.30, y: 0.40 },
  { id: 'dave',    label: 'Dave',    group: 0, x: 0.22, y: 0.55 },

  // Group 1 — Colleagues cluster (top-right)
  { id: 'eve',     label: 'Eve',     group: 1, x: 0.68, y: 0.18 },
  { id: 'frank',   label: 'Frank',   group: 1, x: 0.80, y: 0.32 },
  { id: 'grace',   label: 'Grace',   group: 1, x: 0.72, y: 0.45 },
  { id: 'heidi',   label: 'Heidi',   group: 1, x: 0.85, y: 0.50 },

  // Group 2 — Family cluster (bottom-center)
  { id: 'ivan',    label: 'Ivan',    group: 2, x: 0.40, y: 0.72 },
  { id: 'judy',    label: 'Judy',    group: 2, x: 0.55, y: 0.78 },
  { id: 'karl',    label: 'Karl',    group: 2, x: 0.48, y: 0.90 },
  { id: 'liam',    label: 'Liam',    group: 2, x: 0.62, y: 0.65 },
];

export const edges: ForceEdge[] = [
  // Intra-group 0
  { source: 'alice', target: 'bob' },
  { source: 'alice', target: 'carol' },
  { source: 'bob',   target: 'carol' },
  { source: 'bob',   target: 'dave' },
  { source: 'carol', target: 'dave' },

  // Intra-group 1
  { source: 'eve',   target: 'frank' },
  { source: 'eve',   target: 'grace' },
  { source: 'frank', target: 'grace' },
  { source: 'frank', target: 'heidi' },
  { source: 'grace', target: 'heidi' },

  // Intra-group 2
  { source: 'ivan',  target: 'judy' },
  { source: 'ivan',  target: 'karl' },
  { source: 'judy',  target: 'karl' },
  { source: 'judy',  target: 'liam' },

  // Cross-group bridges
  { source: 'carol', target: 'eve' },
  { source: 'dave',  target: 'ivan' },
  { source: 'grace', target: 'liam' },
  { source: 'alice', target: 'liam' },
];

export const groupLabels: Record<number, string> = {
  0: 'Friends',
  1: 'Colleagues',
  2: 'Family',
};

/** D2 compliance alias */
export const forceGraphData = nodes;

const nodeMap = new Map(nodes.map((n) => [n.id, n]));
export const getNodeById = (id: string) => nodeMap.get(id);

export function getConnectionCount(nodeId: string): number {
  return edges.filter((e) => e.source === nodeId || e.target === nodeId).length;
}

export function toExportRows(): ExportRow[] {
  return nodes.map((n) => ({
    ID: n.id,
    Label: n.label,
    Group: groupLabels[n.group],
    Connections: getConnectionCount(n.id),
  }));
}

export function fromExportRows(rows: ExportRow[]): { nodes: ForceNode[], links: ForceEdge[] } {
  if (!rows.length) return { nodes: [], links: [] };
  const sourceKey = findStringColumn(rows, ['source', 'from', 'from segment', 'from stage']);
  const targetKey = findColumn(rows, ['target', 'to', 'to segment', 'to stage'], v => typeof v === 'string');
  const valueKey = findNumericColumn(rows, ['value', 'weight', 'amount', 'users', 'count']);
  if (!sourceKey || !targetKey) return { nodes: [], links: [] };
  const nodeSet = new Set<string>();
  const links: ForceEdge[] = rows.map(row => {
    const s = String(row[sourceKey] ?? '');
    const t = String(row[targetKey] ?? '');
    nodeSet.add(s);
    nodeSet.add(t);
    return { source: s, target: t, value: valueKey ? Number(row[valueKey] ?? 0) || 0 : 1 } as ForceEdge;
  });
  const count = nodeSet.size;
  const nodes: ForceNode[] = Array.from(nodeSet).map((id, i) => ({
    id,
    label: id,
    group: 0,
    x: (i + 1) / (count + 1),
    y: (i + 1) / (count + 1),
  }));
  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const parsed = fromExportRows(extRows);
    const resolvedNodes = parsed.nodes;
    const resolvedEdges = parsed.links;
    const resolvedNodeMap = new Map(resolvedNodes.map((n) => [n.id, n]));
    return {
      nodes: resolvedNodes,
      edges: resolvedEdges,
      getNodeById: (id: string) => resolvedNodeMap.get(id),
    };
  }
  return {
    nodes,
    edges,
    getNodeById,
  };
}
