import type { ExportRow } from '@core/types';

export interface NetworkNode {
  id: string;
  label: string;
  group: number;
  size: number;
}

export interface NetworkEdge {
  source: string;
  target: string;
  weight: number;
}

export interface PositionedNode extends NetworkNode {
  x: number;
  y: number;
}

export type NetworkGraphDatum = PositionedNode;

export type GroupKey = 0 | 1 | 2 | 3;

export const groupKeys: GroupKey[] = [0, 1, 2, 3];

export const groupLabels: Record<GroupKey, string> = {
  0: 'Engineering',
  1: 'Design',
  2: 'Marketing',
  3: 'Leadership',
};

// 20 nodes across 4 groups representing a social network
const nodes: NetworkNode[] = [
  // Group 0 — Engineering (5 nodes)
  { id: 'n1', label: 'Alice', group: 0, size: 5 },
  { id: 'n2', label: 'Bob', group: 0, size: 4 },
  { id: 'n3', label: 'Carol', group: 0, size: 3 },
  { id: 'n4', label: 'Dave', group: 0, size: 4 },
  { id: 'n5', label: 'Eve', group: 0, size: 2 },
  // Group 1 — Design (5 nodes)
  { id: 'n6', label: 'Frank', group: 1, size: 4 },
  { id: 'n7', label: 'Grace', group: 1, size: 5 },
  { id: 'n8', label: 'Heidi', group: 1, size: 3 },
  { id: 'n9', label: 'Ivan', group: 1, size: 2 },
  { id: 'n10', label: 'Judy', group: 1, size: 3 },
  // Group 2 — Marketing (5 nodes)
  { id: 'n11', label: 'Karl', group: 2, size: 4 },
  { id: 'n12', label: 'Liam', group: 2, size: 3 },
  { id: 'n13', label: 'Mia', group: 2, size: 5 },
  { id: 'n14', label: 'Nina', group: 2, size: 2 },
  { id: 'n15', label: 'Oscar', group: 2, size: 3 },
  // Group 3 — Leadership (5 nodes)
  { id: 'n16', label: 'Pat', group: 3, size: 5 },
  { id: 'n17', label: 'Quinn', group: 3, size: 4 },
  { id: 'n18', label: 'Rosa', group: 3, size: 3 },
  { id: 'n19', label: 'Sam', group: 3, size: 4 },
  { id: 'n20', label: 'Tina', group: 3, size: 2 },
];

// ~30 edges with weights 1-5
export const edges: NetworkEdge[] = [
  // Intra-group Engineering
  { source: 'n1', target: 'n2', weight: 4 },
  { source: 'n1', target: 'n3', weight: 3 },
  { source: 'n2', target: 'n4', weight: 2 },
  { source: 'n3', target: 'n5', weight: 1 },
  { source: 'n4', target: 'n5', weight: 2 },
  // Intra-group Design
  { source: 'n6', target: 'n7', weight: 5 },
  { source: 'n7', target: 'n8', weight: 3 },
  { source: 'n8', target: 'n9', weight: 2 },
  { source: 'n9', target: 'n10', weight: 1 },
  { source: 'n6', target: 'n10', weight: 3 },
  // Intra-group Marketing
  { source: 'n11', target: 'n12', weight: 3 },
  { source: 'n12', target: 'n13', weight: 4 },
  { source: 'n13', target: 'n14', weight: 2 },
  { source: 'n14', target: 'n15', weight: 1 },
  { source: 'n11', target: 'n13', weight: 5 },
  // Intra-group Leadership
  { source: 'n16', target: 'n17', weight: 4 },
  { source: 'n17', target: 'n18', weight: 3 },
  { source: 'n18', target: 'n19', weight: 2 },
  { source: 'n19', target: 'n20', weight: 2 },
  { source: 'n16', target: 'n19', weight: 5 },
  // Cross-group connections
  { source: 'n1', target: 'n7', weight: 3 },
  { source: 'n1', target: 'n16', weight: 4 },
  { source: 'n2', target: 'n11', weight: 2 },
  { source: 'n6', target: 'n13', weight: 2 },
  { source: 'n7', target: 'n17', weight: 3 },
  { source: 'n11', target: 'n16', weight: 4 },
  { source: 'n4', target: 'n9', weight: 1 },
  { source: 'n13', target: 'n17', weight: 3 },
  { source: 'n5', target: 'n15', weight: 1 },
  { source: 'n18', target: 'n8', weight: 2 },
];

// Pre-compute positions: nodes arranged in circular layout by group quadrant
// Group 0: 0-80 deg, Group 1: 90-170 deg, Group 2: 180-260 deg, Group 3: 270-350 deg
function computePositions(): PositionedNode[] {
  const groupAngles: Record<GroupKey, [number, number]> = {
    0: [0, 80],
    1: [90, 170],
    2: [180, 260],
    3: [270, 350],
  };

  // Slight radius variation per node for visual interest
  const radiusOffsets = [0.32, 0.38, 0.28, 0.42, 0.35];

  return nodes.map((node) => {
    const [startDeg, endDeg] = groupAngles[node.group as GroupKey];
    const groupNodes = nodes.filter((n) => n.group === node.group);
    const indexInGroup = groupNodes.indexOf(node);
    const count = groupNodes.length;

    // Spread evenly within the group's angular range
    const angleDeg = startDeg + ((endDeg - startDeg) * indexInGroup) / Math.max(count - 1, 1);
    const angleRad = (angleDeg * Math.PI) / 180;

    const radius = radiusOffsets[indexInGroup % radiusOffsets.length];

    // Map to 0-1 range centered at 0.5
    const x = 0.5 + radius * Math.cos(angleRad);
    const y = 0.5 + radius * Math.sin(angleRad);

    return { ...node, x, y };
  });
}

export const positionedNodes: PositionedNode[] = computePositions();
export const networkGraphData: NetworkGraphDatum[] = positionedNodes;

// Accessors
export const getNodeId = (d: PositionedNode) => d.id;
export const getNodeLabel = (d: PositionedNode) => d.label;
export const getNodeGroup = (d: PositionedNode) => d.group;
export const getNodeSize = (d: PositionedNode) => d.size;
export const getNodeX = (d: PositionedNode) => d.x;
export const getNodeY = (d: PositionedNode) => d.y;

// Helpers
const nodeMap = new Map(positionedNodes.map((n) => [n.id, n]));
export const getNodeById = (id: string) => nodeMap.get(id);

export function getConnectedEdges(nodeId: string): NetworkEdge[] {
  return edges.filter((e) => e.source === nodeId || e.target === nodeId);
}

export function getConnectionCount(nodeId: string): number {
  return getConnectedEdges(nodeId).length;
}

export function getTotalEdgeWeight(nodeId: string): number {
  return getConnectedEdges(nodeId).reduce((sum, e) => sum + e.weight, 0);
}

/** Export edge data — this is the schema the LLM sees via lookup_chart. */
export function toExportRows(): ExportRow[] {
  return edges.map((e) => {
    const s = positionedNodes.find(n => n.id === e.source);
    const t = positionedNodes.find(n => n.id === e.target);
    return {
      Source: s?.label ?? e.source,
      Target: t?.label ?? e.target,
      Weight: e.weight,
    };
  });
}

/** Case-insensitive column lookup. */
function findKey(row: ExportRow, candidates: string[]): string | null {
  const keys = Object.keys(row);
  for (const c of candidates) {
    const found = keys.find(k => k.toLowerCase() === c.toLowerCase());
    if (found) return found;
  }
  return null;
}

/** Read edge data matching toExportRows() columns: Source, Target, Weight. */
export function fromExportRows(rows: ExportRow[]): { nodes: NetworkNode[], links: NetworkEdge[] } {
  if (!rows.length) return { nodes: [], links: [] };
  const first = rows[0];
  const sourceKey = findKey(first, ['Source', 'source', 'from']);
  const targetKey = findKey(first, ['Target', 'target', 'to']);
  const weightKey = findKey(first, ['Weight', 'weight', 'value']);
  if (!sourceKey || !targetKey) return { nodes: [], links: [] };

  const nodeSet = new Set<string>();
  const links: NetworkEdge[] = rows.map(row => {
    const s = String(row[sourceKey] ?? '');
    const t = String(row[targetKey] ?? '');
    nodeSet.add(s);
    nodeSet.add(t);
    return { source: s, target: t, weight: weightKey ? Number(row[weightKey] ?? 0) || 1 : 1 };
  });
  const nodes: NetworkNode[] = Array.from(nodeSet).map((id, i) => ({ id, label: id, group: i % 4, size: 3 }));
  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (!extRows) {
    return {
      positionedNodes,
      edges,
      groupKeys,
    };
  }
  const { nodes: rawNodes, links } = fromExportRows(extRows);
  // Compute circular positions for imported nodes
  const positioned: PositionedNode[] = rawNodes.map((node, i) => {
    const angleDeg = (360 * i) / Math.max(rawNodes.length, 1);
    const angleRad = (angleDeg * Math.PI) / 180;
    const radius = 0.35;
    return {
      ...node,
      x: 0.5 + radius * Math.cos(angleRad),
      y: 0.5 + radius * Math.sin(angleRad),
    };
  });
  return {
    positionedNodes: positioned,
    edges: links,
    groupKeys: Array.from(new Set(rawNodes.map(n => n.group))) as GroupKey[],
  };
}
