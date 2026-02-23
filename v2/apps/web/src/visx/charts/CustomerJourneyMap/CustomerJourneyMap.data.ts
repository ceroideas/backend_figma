import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface JourneyNode {
  id: string;
  label: string;
  stage: number;
}

export interface JourneyLink {
  source: string;
  target: string;
  value: number;
}

export interface CustomerJourneyData {
  nodes: JourneyNode[];
  links: JourneyLink[];
}

export interface PositionedJourneyNode {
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

export interface PositionedJourneyLink {
  source: string;
  target: string;
  value: number;
  sourceNode: PositionedJourneyNode;
  targetNode: PositionedJourneyNode;
  sy0: number;
  sy1: number;
  ty0: number;
  ty1: number;
  path: string;
}

export const getNodeId = (n: JourneyNode) => n.id;
export const getNodeLabel = (n: JourneyNode) => n.label;
export const getLinkSource = (l: JourneyLink) => l.source;
export const getLinkTarget = (l: JourneyLink) => l.target;
export const getLinkValue = (l: JourneyLink) => l.value;

const journeyNodes: JourneyNode[] = [
  { id: 'website',     label: 'Website Visit',   stage: 0 },
  { id: 'landing',     label: 'Landing Page',    stage: 0 },
  { id: 'signup',      label: 'Signup',          stage: 1 },
  { id: 'trial',       label: 'Free Trial',      stage: 1 },
  { id: 'onboarding',  label: 'Onboarding',      stage: 2 },
  { id: 'firstaction', label: 'First Action',    stage: 2 },
  { id: 'activation',  label: 'Activation',      stage: 3 },
  { id: 'subscription',label: 'Subscription',    stage: 4 },
  { id: 'dropoff',     label: 'Drop-off',        stage: 4 },
];

const journeyLinks: JourneyLink[] = [
  { source: 'website',  target: 'signup',      value: 4500 },
  { source: 'website',  target: 'trial',       value: 3200 },
  { source: 'landing',  target: 'signup',      value: 1500 },
  { source: 'landing',  target: 'trial',       value: 800  },
  { source: 'signup',   target: 'onboarding',  value: 4800 },
  { source: 'signup',   target: 'firstaction', value: 1200 },
  { source: 'trial',    target: 'onboarding',  value: 2600 },
  { source: 'trial',    target: 'firstaction', value: 1400 },
  { source: 'onboarding', target: 'activation', value: 5200 },
  { source: 'firstaction', target: 'activation', value: 1800 },
  { source: 'activation', target: 'subscription', value: 4200 },
  { source: 'activation', target: 'dropoff',      value: 2800 },
];

export const journeyData: CustomerJourneyData = { nodes: journeyNodes, links: journeyLinks };

export function computeJourneyLayout(
  nodes: JourneyNode[],
  links: JourneyLink[],
  width: number,
  height: number,
  stageColors: string[],
  nodeWidth: number,
  nodePadding: number,
): { nodes: PositionedJourneyNode[]; links: PositionedJourneyLink[] } {
  const columns = new Map<number, JourneyNode[]>();
  for (const node of nodes) {
    const col = columns.get(node.stage) ?? [];
    col.push(node);
    columns.set(node.stage, col);
  }
  const numColumns = Math.max(...Array.from(columns.keys())) + 1;

  const nodeTotalMap = new Map<string, number>();
  for (const node of nodes) {
    const inValue = links.filter(l => l.target === node.id).reduce((s, l) => s + l.value, 0);
    const outValue = links.filter(l => l.source === node.id).reduce((s, l) => s + l.value, 0);
    nodeTotalMap.set(node.id, Math.max(inValue, outValue));
  }

  const positionedNodeMap = new Map<string, PositionedJourneyNode>();
  const positionedNodes: PositionedJourneyNode[] = [];

  for (let col = 0; col < numColumns; col++) {
    const colNodes = columns.get(col) ?? [];
    const colX = numColumns > 1 ? (col / (numColumns - 1)) * (width - nodeWidth) : 0;
    const totalColValue = colNodes.reduce((s, n) => s + (nodeTotalMap.get(n.id) ?? 0), 0);
    const totalGap = (colNodes.length - 1) * nodePadding;
    const availableHeight = height - totalGap;

    let yOffset = 0;
    colNodes.forEach((node, i) => {
      const nodeTotal = nodeTotalMap.get(node.id) ?? 0;
      const nodeHeight = totalColValue > 0 ? (nodeTotal / totalColValue) * availableHeight : availableHeight / colNodes.length;
      const positioned: PositionedJourneyNode = {
        id: node.id,
        label: node.label,
        stage: node.stage,
        x: colX,
        y: yOffset,
        width: nodeWidth,
        height: Math.max(nodeHeight, 2),
        totalValue: nodeTotal,
        color: stageColors[col % stageColors.length],
      };
      positionedNodeMap.set(node.id, positioned);
      positionedNodes.push(positioned);
      yOffset += nodeHeight + nodePadding;
    });
  }

  const sourceOffsets = new Map<string, number>();
  const targetOffsets = new Map<string, number>();

  const sortedLinks = [...links].sort((a, b) => {
    const aS = positionedNodeMap.get(a.source);
    const bS = positionedNodeMap.get(b.source);
    if (!aS || !bS) return 0;
    return aS.y - bS.y;
  });

  const positionedLinks: PositionedJourneyLink[] = sortedLinks.map(link => {
    const sourceNode = positionedNodeMap.get(link.source)!;
    const targetNode = positionedNodeMap.get(link.target)!;
    const sourceRH = sourceNode.totalValue > 0 ? (link.value / sourceNode.totalValue) * sourceNode.height : 0;
    const targetRH = targetNode.totalValue > 0 ? (link.value / targetNode.totalValue) * targetNode.height : 0;
    const sOff = sourceOffsets.get(link.source) ?? 0;
    const tOff = targetOffsets.get(link.target) ?? 0;
    const sy0 = sourceNode.y + sOff;
    const sy1 = sy0 + sourceRH;
    const ty0 = targetNode.y + tOff;
    const ty1 = ty0 + targetRH;
    sourceOffsets.set(link.source, sOff + sourceRH);
    targetOffsets.set(link.target, tOff + targetRH);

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

    return { source: link.source, target: link.target, value: link.value, sourceNode, targetNode, sy0, sy1, ty0, ty1, path };
  });

  return { nodes: positionedNodes, links: positionedLinks };
}

export function toExportRows(): ExportRow[] {
  return journeyLinks.map(l => {
    const sn = journeyNodes.find(n => n.id === l.source);
    const tn = journeyNodes.find(n => n.id === l.target);
    return { Source: sn?.label ?? l.source, Target: tn?.label ?? l.target, Value: l.value };
  });
}

export function fromExportRows(rows: ExportRow[]): CustomerJourneyData {
  if (!rows.length) return { nodes: [], links: [] };
  const sourceKey = findStringColumn(rows, ['source', 'Source', 'from', 'origin']);
  const targetKey = findStringColumn(rows, ['target', 'Target', 'to', 'destination']);
  const valueKey = findNumericColumn(rows, ['value', 'Value', 'users', 'count', 'volume']);
  if (!sourceKey || !targetKey) return { nodes: [], links: [] };

  const nodeSet = new Set<string>();
  const links: JourneyLink[] = rows.map(row => {
    const s = String(row[sourceKey] ?? '');
    const t = String(row[targetKey] ?? '');
    nodeSet.add(s);
    nodeSet.add(t);
    return { source: s, target: t, value: valueKey ? Number(row[valueKey] ?? 0) || 0 : 1 };
  });

  const targetOnly = new Set<string>();
  const sourceOnly = new Set<string>();
  for (const l of links) {
    if (!links.some(x => x.target === l.source)) sourceOnly.add(l.source);
    if (!links.some(x => x.source === l.target)) targetOnly.add(l.target);
  }
  const nodes: JourneyNode[] = Array.from(nodeSet).map(id => {
    const stage = sourceOnly.has(id) ? 0 : targetOnly.has(id) ? 2 : 1;
    return { id, label: id, stage };
  });

  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (!extRows) return journeyData;
  const parsed = fromExportRows(extRows);
  if (!parsed.nodes.length) return journeyData;
  return parsed;
}
