import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface AlluvialDatum {
  source: string;
  target: string;
  value: number;
}

export interface AlluvialNode {
  id: string;
  label: string;
  stage: number;
}

export interface AlluvialFlow {
  source: string;
  target: string;
  value: number;
}

export const getSource = (d: AlluvialDatum) => d.source;
export const getTarget = (d: AlluvialDatum) => d.target;
export const getValue = (d: AlluvialDatum) => d.value;

export interface PositionedNode {
  id: string;
  label: string;
  stage: number;
  x: number;
  y: number;
  width: number;
  height: number;
  totalValue: number;
  color: string;
}

export interface PositionedFlow {
  source: string;
  target: string;
  value: number;
  sourceNode: PositionedNode;
  targetNode: PositionedNode;
  sy0: number;
  sy1: number;
  ty0: number;
  ty1: number;
  path: string;
}

export interface AlluvialLayout {
  nodes: PositionedNode[];
  flows: PositionedFlow[];
}

export const stageLabels = ['Initial', 'After 6 Months', 'After 1 Year'];

// --- Inline data: Customer segmentation over time ---

export const alluvialNodes: AlluvialNode[] = [
  // Stage 0 - Initial
  { id: 's0-free', label: 'Free', stage: 0 },
  { id: 's0-basic', label: 'Basic', stage: 0 },
  { id: 's0-premium', label: 'Premium', stage: 0 },
  { id: 's0-enterprise', label: 'Enterprise', stage: 0 },

  // Stage 1 - After 6 Months
  { id: 's1-free', label: 'Free', stage: 1 },
  { id: 's1-basic', label: 'Basic', stage: 1 },
  { id: 's1-premium', label: 'Premium', stage: 1 },
  { id: 's1-enterprise', label: 'Enterprise', stage: 1 },

  // Stage 2 - After 1 Year
  { id: 's2-churned', label: 'Churned', stage: 2 },
  { id: 's2-free', label: 'Free', stage: 2 },
  { id: 's2-basic', label: 'Basic', stage: 2 },
  { id: 's2-premium', label: 'Premium', stage: 2 },
  { id: 's2-enterprise', label: 'Enterprise', stage: 2 },
];

export const alluvialFlows: AlluvialFlow[] = [
  // Stage 0 -> Stage 1 transitions
  // Free (400 total) -> ...
  { source: 's0-free', target: 's1-free', value: 220 },
  { source: 's0-free', target: 's1-basic', value: 120 },
  { source: 's0-free', target: 's1-premium', value: 40 },
  { source: 's0-free', target: 's1-enterprise', value: 20 },

  // Basic (300 total) -> ...
  { source: 's0-basic', target: 's1-free', value: 30 },
  { source: 's0-basic', target: 's1-basic', value: 160 },
  { source: 's0-basic', target: 's1-premium', value: 80 },
  { source: 's0-basic', target: 's1-enterprise', value: 30 },

  // Premium (200 total) -> ...
  { source: 's0-premium', target: 's1-basic', value: 20 },
  { source: 's0-premium', target: 's1-premium', value: 120 },
  { source: 's0-premium', target: 's1-enterprise', value: 60 },

  // Enterprise (100 total) -> ...
  { source: 's0-enterprise', target: 's1-basic', value: 10 },
  { source: 's0-enterprise', target: 's1-premium', value: 10 },
  { source: 's0-enterprise', target: 's1-enterprise', value: 80 },

  // Stage 1 -> Stage 2 transitions
  // Free (250 total) -> ...
  { source: 's1-free', target: 's2-churned', value: 100 },
  { source: 's1-free', target: 's2-free', value: 100 },
  { source: 's1-free', target: 's2-basic', value: 40 },
  { source: 's1-free', target: 's2-premium', value: 10 },

  // Basic (350 total) -> ...  (actually 310 from inflows, padded to match)
  { source: 's1-basic', target: 's2-churned', value: 50 },
  { source: 's1-basic', target: 's2-free', value: 30 },
  { source: 's1-basic', target: 's2-basic', value: 160 },
  { source: 's1-basic', target: 's2-premium', value: 60 },
  { source: 's1-basic', target: 's2-enterprise', value: 50 },

  // Premium (250 total) -> ...
  { source: 's1-premium', target: 's2-churned', value: 30 },
  { source: 's1-premium', target: 's2-free', value: 20 },
  { source: 's1-premium', target: 's2-basic', value: 30 },
  { source: 's1-premium', target: 's2-premium', value: 120 },
  { source: 's1-premium', target: 's2-enterprise', value: 50 },

  // Enterprise (150 total) -> ... (actually 190 from inflows, trimmed to match)
  { source: 's1-enterprise', target: 's2-churned', value: 20 },
  { source: 's1-enterprise', target: 's2-basic', value: 20 },
  { source: 's1-enterprise', target: 's2-premium', value: 10 },
  { source: 's1-enterprise', target: 's2-enterprise', value: 100 },
];

/** Primary dataset as AlluvialDatum[] — flows are the canonical rows */
export const alluvialData: AlluvialDatum[] = alluvialFlows.map(f => ({
  source: f.source,
  target: f.target,
  value: f.value,
}));

/**
 * Compute positioned nodes and flow ribbon paths for an alluvial diagram.
 */
export function computeAlluvialLayout(
  nodes: AlluvialNode[],
  flows: AlluvialFlow[],
  width: number,
  height: number,
  nodeWidth: number,
  colorMap: Record<string, string>,
): AlluvialLayout {
  const nodePadding = 14;

  // Group nodes by stage
  const stages = new Map<number, AlluvialNode[]>();
  for (const node of nodes) {
    const col = stages.get(node.stage) ?? [];
    col.push(node);
    stages.set(node.stage, col);
  }

  const numStages = Math.max(...Array.from(stages.keys())) + 1;

  // Compute total value for each node (max of inflow, outflow)
  const nodeTotalMap = new Map<string, number>();
  for (const node of nodes) {
    const inValue = flows
      .filter((f) => f.target === node.id)
      .reduce((sum, f) => sum + f.value, 0);
    const outValue = flows
      .filter((f) => f.source === node.id)
      .reduce((sum, f) => sum + f.value, 0);
    nodeTotalMap.set(node.id, Math.max(inValue, outValue));
  }

  // Position nodes within each stage column
  const positionedNodeMap = new Map<string, PositionedNode>();
  const positionedNodes: PositionedNode[] = [];

  for (let stage = 0; stage < numStages; stage++) {
    const stageNodes = stages.get(stage) ?? [];
    const colX = numStages > 1
      ? (stage / (numStages - 1)) * (width - nodeWidth)
      : (width - nodeWidth) / 2;

    const totalColValue = stageNodes.reduce(
      (sum, n) => sum + (nodeTotalMap.get(n.id) ?? 0),
      0,
    );

    const totalGap = (stageNodes.length - 1) * nodePadding;
    const availableHeight = height - totalGap;

    let yOffset = 0;
    for (const node of stageNodes) {
      const nodeTotal = nodeTotalMap.get(node.id) ?? 0;
      const nodeHeight = totalColValue > 0
        ? (nodeTotal / totalColValue) * availableHeight
        : availableHeight / stageNodes.length;

      // Extract the category name from the id (e.g., 's0-free' -> 'Free')
      const category = node.label;
      const color = colorMap[category] ?? '#888888';

      const positioned: PositionedNode = {
        id: node.id,
        label: node.label,
        stage: node.stage,
        x: colX,
        y: yOffset,
        width: nodeWidth,
        height: nodeHeight,
        totalValue: nodeTotal,
        color,
      };

      positionedNodeMap.set(node.id, positioned);
      positionedNodes.push(positioned);
      yOffset += nodeHeight + nodePadding;
    }
  }

  // Compute flow ribbon positions
  const sourceOffsets = new Map<string, number>();
  const targetOffsets = new Map<string, number>();

  // Sort flows by source y then target y for cleaner crossings
  const sortedFlows = [...flows].sort((a, b) => {
    const aSource = positionedNodeMap.get(a.source);
    const bSource = positionedNodeMap.get(b.source);
    const aTarget = positionedNodeMap.get(a.target);
    const bTarget = positionedNodeMap.get(b.target);
    if (!aSource || !bSource || !aTarget || !bTarget) return 0;
    if (aSource.y !== bSource.y) return aSource.y - bSource.y;
    return aTarget.y - bTarget.y;
  });

  const positionedFlows: PositionedFlow[] = sortedFlows.map((flow) => {
    const sourceNode = positionedNodeMap.get(flow.source)!;
    const targetNode = positionedNodeMap.get(flow.target)!;

    const sourceRibbonHeight =
      sourceNode.totalValue > 0
        ? (flow.value / sourceNode.totalValue) * sourceNode.height
        : 0;

    const targetRibbonHeight =
      targetNode.totalValue > 0
        ? (flow.value / targetNode.totalValue) * targetNode.height
        : 0;

    const sourceYOffset = sourceOffsets.get(flow.source) ?? 0;
    const targetYOffset = targetOffsets.get(flow.target) ?? 0;

    const sy0 = sourceNode.y + sourceYOffset;
    const sy1 = sy0 + sourceRibbonHeight;
    const ty0 = targetNode.y + targetYOffset;
    const ty1 = ty0 + targetRibbonHeight;

    sourceOffsets.set(flow.source, sourceYOffset + sourceRibbonHeight);
    targetOffsets.set(flow.target, targetYOffset + targetRibbonHeight);

    // Cubic bezier ribbon path
    const sx = sourceNode.x + sourceNode.width;
    const tx = targetNode.x;
    const mx = (sx + tx) / 2;

    const path = [
      `M${sx},${sy0}`,
      `C${mx},${sy0} ${mx},${ty0} ${tx},${ty0}`,
      `L${tx},${ty1}`,
      `C${mx},${ty1} ${mx},${sy1} ${sx},${sy1}`,
      'Z',
    ].join(' ');

    return {
      source: flow.source,
      target: flow.target,
      value: flow.value,
      sourceNode,
      targetNode,
      sy0,
      sy1,
      ty0,
      ty1,
      path,
    };
  });

  return { nodes: positionedNodes, flows: positionedFlows };
}

export function toExportRows(): ExportRow[] {
  return alluvialFlows.map((flow) => {
    const sourceNode = alluvialNodes.find((n) => n.id === flow.source);
    const targetNode = alluvialNodes.find((n) => n.id === flow.target);
    return {
      'From Stage': stageLabels[sourceNode?.stage ?? 0],
      'From Segment': sourceNode?.label ?? flow.source,
      'To Stage': stageLabels[targetNode?.stage ?? 0],
      'To Segment': targetNode?.label ?? flow.target,
      Users: flow.value,
    };
  });
}

export function fromExportRows(rows: ExportRow[]): { nodes: AlluvialNode[], links: AlluvialFlow[] } {
  if (!rows.length) return { nodes: [], links: [] };
  const sourceKey = findStringColumn(rows, ['source', 'from', 'from segment', 'from stage']);
  const targetKey = findColumn(rows, ['target', 'to', 'to segment', 'to stage'], v => typeof v === 'string');
  const valueKey = findNumericColumn(rows, ['value', 'weight', 'amount', 'users', 'count']);
  if (!sourceKey || !targetKey) return { nodes: [], links: [] };
  const nodeSet = new Set<string>();
  const links: AlluvialFlow[] = rows.map(row => {
    const s = String(row[sourceKey] ?? '');
    const t = String(row[targetKey] ?? '');
    nodeSet.add(s);
    nodeSet.add(t);
    return { source: s, target: t, value: valueKey ? Number(row[valueKey] ?? 0) || 0 : 1 } as AlluvialFlow;
  });
  const nodes = Array.from(nodeSet).map((id, i) => ({ id, label: id, stage: 0 } as AlluvialNode));
  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const { nodes, links } = fromExportRows(extRows);
    return { alluvialNodes: nodes, alluvialFlows: links };
  }
  return { alluvialNodes, alluvialFlows };
}
