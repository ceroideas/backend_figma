import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface SankeyDatum {
  source: string;
  target: string;
  value: number;
}

export interface SankeyNode {
  id: string;
  label: string;
  column: number;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

export interface PositionedNode {
  id: string;
  label: string;
  column: number;
  x: number;
  y: number;
  width: number;
  height: number;
  totalValue: number;
  color: string;
}

export interface PositionedLink {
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

export interface SankeyLayout {
  nodes: PositionedNode[];
  links: PositionedLink[];
}

// --- Inline data: Website user journey flow ---

export const sankeyNodes: SankeyNode[] = [
  // Column 0 - Sources
  { id: 'direct', label: 'Direct', column: 0 },
  { id: 'organic', label: 'Organic Search', column: 0 },
  { id: 'social', label: 'Social Media', column: 0 },
  { id: 'referral', label: 'Referral', column: 0 },

  // Column 1 - Pages
  { id: 'homepage', label: 'Homepage', column: 1 },
  { id: 'product', label: 'Product Page', column: 1 },
  { id: 'blog', label: 'Blog', column: 1 },
  { id: 'pricing', label: 'Pricing', column: 1 },

  // Column 2 - Outcomes
  { id: 'signup', label: 'Signed Up', column: 2 },
  { id: 'download', label: 'Downloaded', column: 2 },
  { id: 'purchase', label: 'Purchased', column: 2 },
  { id: 'bounced', label: 'Bounced', column: 2 },
];

export const sankeyLinks: SankeyLink[] = [
  // Sources -> Pages
  { source: 'direct', target: 'homepage', value: 2000 },
  { source: 'direct', target: 'product', value: 1200 },
  { source: 'direct', target: 'pricing', value: 800 },

  { source: 'organic', target: 'homepage', value: 1200 },
  { source: 'organic', target: 'blog', value: 1000 },
  { source: 'organic', target: 'product', value: 800 },

  { source: 'social', target: 'homepage', value: 1000 },
  { source: 'social', target: 'blog', value: 600 },
  { source: 'social', target: 'product', value: 400 },

  { source: 'referral', target: 'homepage', value: 500 },
  { source: 'referral', target: 'product', value: 300 },
  { source: 'referral', target: 'blog', value: 200 },

  // Pages -> Outcomes
  { source: 'homepage', target: 'signup', value: 1200 },
  { source: 'homepage', target: 'bounced', value: 2500 },
  { source: 'homepage', target: 'download', value: 1000 },

  { source: 'product', target: 'purchase', value: 1000 },
  { source: 'product', target: 'signup', value: 700 },
  { source: 'product', target: 'bounced', value: 1000 },

  { source: 'blog', target: 'download', value: 800 },
  { source: 'blog', target: 'signup', value: 400 },
  { source: 'blog', target: 'bounced', value: 600 },

  { source: 'pricing', target: 'purchase', value: 200 },
  { source: 'pricing', target: 'signup', value: 200 },
  { source: 'pricing', target: 'bounced', value: 400 },
];

export const sankeyData: SankeyDatum[] = sankeyLinks;

/**
 * Compute positioned nodes and link ribbon paths for a Sankey diagram.
 */
export function computeSankeyLayout(
  nodes: SankeyNode[],
  links: SankeyLink[],
  width: number,
  height: number,
  nodeColors: Record<number, string[]>,
): SankeyLayout {
  const nodeWidth = 16;
  const nodePadding = 12;

  // Group nodes by column
  const columns = new Map<number, SankeyNode[]>();
  for (const node of nodes) {
    const col = columns.get(node.column) ?? [];
    col.push(node);
    columns.set(node.column, col);
  }

  const numColumns = Math.max(...Array.from(columns.keys())) + 1;

  // Compute total value for each node (sum of all connected links)
  const nodeTotalMap = new Map<string, number>();
  for (const node of nodes) {
    const inValue = links
      .filter((l) => l.target === node.id)
      .reduce((sum, l) => sum + l.value, 0);
    const outValue = links
      .filter((l) => l.source === node.id)
      .reduce((sum, l) => sum + l.value, 0);
    nodeTotalMap.set(node.id, Math.max(inValue, outValue));
  }

  // Position nodes within each column
  const positionedNodeMap = new Map<string, PositionedNode>();
  const positionedNodes: PositionedNode[] = [];

  for (let col = 0; col < numColumns; col++) {
    const colNodes = columns.get(col) ?? [];
    const colX = (col / (numColumns - 1)) * (width - nodeWidth);
    const colors = nodeColors[col] ?? ['#888888'];

    // Total value in this column
    const totalColValue = colNodes.reduce(
      (sum, n) => sum + (nodeTotalMap.get(n.id) ?? 0),
      0,
    );

    // Available height minus gaps
    const totalGap = (colNodes.length - 1) * nodePadding;
    const availableHeight = height - totalGap;

    let yOffset = 0;
    colNodes.forEach((node, i) => {
      const nodeTotal = nodeTotalMap.get(node.id) ?? 0;
      const nodeHeight = totalColValue > 0
        ? (nodeTotal / totalColValue) * availableHeight
        : availableHeight / colNodes.length;

      const positioned: PositionedNode = {
        id: node.id,
        label: node.label,
        column: node.column,
        x: colX,
        y: yOffset,
        width: nodeWidth,
        height: nodeHeight,
        totalValue: nodeTotal,
        color: colors[i % colors.length],
      };

      positionedNodeMap.set(node.id, positioned);
      positionedNodes.push(positioned);
      yOffset += nodeHeight + nodePadding;
    });
  }

  // Compute link positions
  // Track how much vertical space has been used on each side of each node
  const sourceOffsets = new Map<string, number>();
  const targetOffsets = new Map<string, number>();

  // Sort links by source node y position, then target node y position for cleaner flow
  const sortedLinks = [...links].sort((a, b) => {
    const aSource = positionedNodeMap.get(a.source);
    const bSource = positionedNodeMap.get(b.source);
    const aTarget = positionedNodeMap.get(a.target);
    const bTarget = positionedNodeMap.get(b.target);
    if (!aSource || !bSource || !aTarget || !bTarget) return 0;
    if (aSource.y !== bSource.y) return aSource.y - bSource.y;
    return aTarget.y - bTarget.y;
  });

  const positionedLinks: PositionedLink[] = sortedLinks.map((link) => {
    const sourceNode = positionedNodeMap.get(link.source)!;
    const targetNode = positionedNodeMap.get(link.target)!;

    // Ribbon height at source side
    const sourceRibbonHeight =
      sourceNode.totalValue > 0
        ? (link.value / sourceNode.totalValue) * sourceNode.height
        : 0;

    // Ribbon height at target side
    const targetRibbonHeight =
      targetNode.totalValue > 0
        ? (link.value / targetNode.totalValue) * targetNode.height
        : 0;

    const sourceYOffset = sourceOffsets.get(link.source) ?? 0;
    const targetYOffset = targetOffsets.get(link.target) ?? 0;

    const sy0 = sourceNode.y + sourceYOffset;
    const sy1 = sy0 + sourceRibbonHeight;
    const ty0 = targetNode.y + targetYOffset;
    const ty1 = ty0 + targetRibbonHeight;

    sourceOffsets.set(link.source, sourceYOffset + sourceRibbonHeight);
    targetOffsets.set(link.target, targetYOffset + targetRibbonHeight);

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
      source: link.source,
      target: link.target,
      value: link.value,
      sourceNode,
      targetNode,
      sy0,
      sy1,
      ty0,
      ty1,
      path,
    };
  });

  return { nodes: positionedNodes, links: positionedLinks };
}

export function toExportRows(): ExportRow[] {
  return sankeyLinks.map((link) => {
    const sourceNode = sankeyNodes.find((n) => n.id === link.source);
    const targetNode = sankeyNodes.find((n) => n.id === link.target);
    return {
      Source: sourceNode?.label ?? link.source,
      Target: targetNode?.label ?? link.target,
      Value: link.value,
    };
  });
}

/** Read edge data matching toExportRows() columns: Source, Target, Value. */
export function fromExportRows(rows: ExportRow[]): { nodes: SankeyNode[], links: SankeyLink[] } {
  if (!rows.length) return { nodes: [], links: [] };
  const sourceKey = findStringColumn(rows, ['source', 'from', 'origin']);
  const targetKey = findStringColumn(rows, ['target', 'to', 'destination']);
  const valueKey = findNumericColumn(rows, ['value', 'weight', 'amount', 'flow']);
  if (!sourceKey || !targetKey) return { nodes: [], links: [] };

  const nodeSet = new Set<string>();
  const links: SankeyLink[] = rows.map(row => {
    const s = String(row[sourceKey] ?? '');
    const t = String(row[targetKey] ?? '');
    nodeSet.add(s);
    nodeSet.add(t);
    return { source: s, target: t, value: valueKey ? Number(row[valueKey] ?? 0) || 0 : 1 };
  });

  // Infer columns from the flow order: sources that never appear as targets → column 0, etc.
  const targetOnly = new Set<string>();
  const sourceOnly = new Set<string>();
  for (const l of links) {
    if (!links.some(x => x.target === l.source)) sourceOnly.add(l.source);
    if (!links.some(x => x.source === l.target)) targetOnly.add(l.target);
  }
  const nodes: SankeyNode[] = Array.from(nodeSet).map((id) => {
    const col = sourceOnly.has(id) ? 0 : targetOnly.has(id) ? 2 : 1;
    return { id, label: id, column: col };
  });

  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (!extRows) {
    return {
      sankeyNodes,
      sankeyLinks,
    };
  }
  const { nodes, links } = fromExportRows(extRows);
  return {
    sankeyNodes: nodes,
    sankeyLinks: links,
  };
}
