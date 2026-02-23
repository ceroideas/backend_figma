import type { ExportRow } from '@core/types';
import { findStringColumn, findColumn } from '@core/data';

export type Perspective = 'financial' | 'customer' | 'process' | 'learning';

export interface StrategyMapDatum {
  id: string;
  label: string;
  perspective: Perspective;
  /** Normalised X position within the lane (0-1) */
  nx: number;
}

export interface ObjectiveNode extends StrategyMapDatum {}

export interface ObjectiveLink {
  sourceId: string;
  targetId: string;
}

export const perspectiveOrder: Perspective[] = ['financial', 'customer', 'process', 'learning'];

export const perspectiveLabels: Record<Perspective, string> = {
  financial: 'Financial',
  customer: 'Customer',
  process: 'Internal Process',
  learning: 'Learning & Growth',
};

/** Accessor: get the label from a datum */
export const getLabel = (d: StrategyMapDatum) => d.label;
/** Accessor: get the perspective from a datum */
export const getPerspective = (d: StrategyMapDatum) => d.perspective;

export const strategyMapData: StrategyMapDatum[] = [
  // Financial (top)
  { id: 'f1', label: 'Revenue Growth', perspective: 'financial', nx: 0.2 },
  { id: 'f2', label: 'Profit Margin', perspective: 'financial', nx: 0.5 },
  { id: 'f3', label: 'Cost Efficiency', perspective: 'financial', nx: 0.8 },

  // Customer
  { id: 'c1', label: 'Customer\nSatisfaction', perspective: 'customer', nx: 0.15 },
  { id: 'c2', label: 'Market\nExpansion', perspective: 'customer', nx: 0.42 },
  { id: 'c3', label: 'Brand\nRecognition', perspective: 'customer', nx: 0.68 },
  { id: 'c4', label: 'Customer\nRetention', perspective: 'customer', nx: 0.88 },

  // Process
  { id: 'p1', label: 'Product\nInnovation', perspective: 'process', nx: 0.18 },
  { id: 'p2', label: 'Operational\nExcellence', perspective: 'process', nx: 0.45 },
  { id: 'p3', label: 'Supply Chain\nOptimization', perspective: 'process', nx: 0.72 },

  // Learning & Growth
  { id: 'l1', label: 'Employee\nDevelopment', perspective: 'learning', nx: 0.2 },
  { id: 'l2', label: 'Technology\nInfrastructure', perspective: 'learning', nx: 0.5 },
  { id: 'l3', label: 'Knowledge\nManagement', perspective: 'learning', nx: 0.8 },
];

export const objectiveLinks: ObjectiveLink[] = [
  // Learning → Process
  { sourceId: 'l1', targetId: 'p1' },
  { sourceId: 'l1', targetId: 'p2' },
  { sourceId: 'l2', targetId: 'p2' },
  { sourceId: 'l2', targetId: 'p3' },
  { sourceId: 'l3', targetId: 'p1' },

  // Process → Customer
  { sourceId: 'p1', targetId: 'c1' },
  { sourceId: 'p1', targetId: 'c2' },
  { sourceId: 'p2', targetId: 'c4' },
  { sourceId: 'p3', targetId: 'c3' },
  { sourceId: 'p3', targetId: 'c4' },

  // Customer → Financial
  { sourceId: 'c1', targetId: 'f1' },
  { sourceId: 'c2', targetId: 'f1' },
  { sourceId: 'c3', targetId: 'f2' },
  { sourceId: 'c4', targetId: 'f2' },
  { sourceId: 'c4', targetId: 'f3' },
];

export const objectives = strategyMapData;

export const objectiveById = new Map(strategyMapData.map((o) => [o.id, o]));

export function toExportRows(): ExportRow[] {
  return strategyMapData.map((o) => ({
    'Objective': o.label.replace('\n', ' '),
    'Perspective': perspectiveLabels[o.perspective],
  }));
}

export function fromExportRows(rows: ExportRow[]): { nodes: ObjectiveNode[], links: ObjectiveLink[] } {
  if (!rows.length) return { nodes: [], links: [] };
  const labelKey = findStringColumn(rows, ['objective', 'label', 'name']);
  const perspectiveKey = findColumn(rows, ['perspective', 'category', 'group'], v => typeof v === 'string');
  if (!labelKey) return { nodes: [], links: [] };

  const perspectiveMap: Record<string, Perspective> = {
    financial: 'financial',
    finance: 'financial',
    revenue: 'financial',
    customer: 'customer',
    client: 'customer',
    market: 'customer',
    'internal process': 'process',
    'internal processes': 'process',
    process: 'process',
    processes: 'process',
    internal: 'process',
    operational: 'process',
    operations: 'process',
    'learning & growth': 'learning',
    'learning and growth': 'learning',
    learning: 'learning',
    growth: 'learning',
    people: 'learning',
    talent: 'learning',
    innovation: 'learning',
  };

  // First pass: create nodes with placeholder nx
  const rawNodes: ObjectiveNode[] = rows.map((row, i) => {
    const label = String(row[labelKey] ?? '');
    const rawPerspective = perspectiveKey ? String(row[perspectiveKey] ?? '').toLowerCase() : '';
    const perspective = perspectiveMap[rawPerspective] ?? 'financial';
    return { id: `node-${i}`, label, perspective, nx: 0 };
  });

  // Second pass: compute nx per-perspective so nodes spread evenly within each lane
  const perLaneCounts = new Map<Perspective, number>();
  const perLaneIndex = new Map<string, number>();
  for (const n of rawNodes) {
    const count = perLaneCounts.get(n.perspective) ?? 0;
    perLaneIndex.set(n.id, count);
    perLaneCounts.set(n.perspective, count + 1);
  }
  const nodes: ObjectiveNode[] = rawNodes.map((n) => {
    const total = perLaneCounts.get(n.perspective) ?? 1;
    const idx = perLaneIndex.get(n.id) ?? 0;
    return { ...n, nx: (idx + 1) / (total + 1) };
  });

  // Auto-generate links: connect each node to its nearest node in the adjacent higher perspective
  const linkSet = new Set<string>();
  for (let pi = perspectiveOrder.length - 1; pi > 0; pi--) {
    const sourcePerspective = perspectiveOrder[pi];
    const targetPerspective = perspectiveOrder[pi - 1];
    const sources = nodes.filter((n) => n.perspective === sourcePerspective);
    const targets = nodes.filter((n) => n.perspective === targetPerspective);
    if (!sources.length || !targets.length) continue;
    for (const src of sources) {
      let bestDist = Infinity;
      let bestTarget = targets[0];
      for (const tgt of targets) {
        const dist = Math.abs(src.nx - tgt.nx);
        if (dist < bestDist) { bestDist = dist; bestTarget = tgt; }
      }
      linkSet.add(`${src.id}→${bestTarget.id}`);
    }
  }

  const links = [...linkSet].map((key) => {
    const [sourceId, targetId] = key.split('→');
    return { sourceId, targetId };
  });

  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const { nodes, links } = fromExportRows(extRows);
    const byId = new Map(nodes.map((o) => [o.id, o]));
    // Only include perspectives that actually have nodes
    const activePerspectives = perspectiveOrder.filter(
      (p) => nodes.some((n) => n.perspective === p),
    );
    return {
      objectives: nodes,
      objectiveLinks: links,
      objectiveById: byId,
      perspectiveOrder: activePerspectives,
      perspectiveLabels,
    };
  }
  return {
    objectives,
    objectiveLinks,
    objectiveById,
    perspectiveOrder,
    perspectiveLabels,
  };
}
