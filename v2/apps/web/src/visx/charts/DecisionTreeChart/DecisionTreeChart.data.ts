import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export type NodeType = 'decision' | 'chance' | 'outcome';

/** Primary datum for the decision tree chart — represents a single node */
export interface DecisionTreeDatum {
  id: string;
  label: string;
  type: NodeType;
  nx: number;
  ny: number;
  value?: number;
  ev?: number;
}

export interface TreeNode {
  id: string;
  label: string;
  type: NodeType;
  /** Normalised position (0-1) within the chart area */
  nx: number;
  ny: number;
  /** Dollar value for outcome nodes */
  value?: number;
  /** Expected value computed for decision / chance nodes */
  ev?: number;
}

export interface TreeLink {
  sourceId: string;
  targetId: string;
  label: string;
  /** Probability label for chance branches (e.g. "60%") */
  probability?: string;
}

// --- Node layout (left-to-right) ---

export const decisionTreeNodes: TreeNode[] = [
  // Root decision
  { id: 'invest', label: 'Invest?', type: 'decision', nx: 0.08, ny: 0.42, ev: 2.15 },

  // "Invest $2M" → chance node
  { id: 'chance', label: 'Market\nOutcome', type: 'chance', nx: 0.42, ny: 0.24, ev: 2.15 },

  // Chance outcomes
  { id: 'success', label: '$5M', type: 'outcome', nx: 0.88, ny: 0.06, value: 5 },
  { id: 'moderate', label: '$2.5M', type: 'outcome', nx: 0.88, ny: 0.28, value: 2.5 },
  { id: 'failure', label: '-$1M', type: 'outcome', nx: 0.88, ny: 0.50, value: -1 },

  // "Don't Invest" → outcome
  { id: 'noInvest', label: '$0', type: 'outcome', nx: 0.88, ny: 0.76, value: 0 },
];

export const decisionTreeLinks: TreeLink[] = [
  { sourceId: 'invest', targetId: 'chance', label: 'Invest $2M' },
  { sourceId: 'invest', targetId: 'noInvest', label: "Don't Invest" },
  { sourceId: 'chance', targetId: 'success', label: 'Success', probability: '60%' },
  { sourceId: 'chance', targetId: 'moderate', label: 'Moderate', probability: '25%' },
  { sourceId: 'chance', targetId: 'failure', label: 'Failure', probability: '15%' },
];

export const nodeById = new Map(decisionTreeNodes.map((n) => [n.id, n]));

/** Static data alias for compliance (D2) */
export const decisionTreeData: DecisionTreeDatum[] = decisionTreeNodes;

export function toExportRows(): ExportRow[] {
  return decisionTreeLinks.map((lk) => {
    const target = nodeById.get(lk.targetId)!;
    return {
      'From': nodeById.get(lk.sourceId)!.label.replace('\n', ' '),
      'Branch': lk.label,
      'Probability': lk.probability ?? '',
      'Payoff ($M)': target.value ?? '',
      'Node Type': target.type,
    };
  });
}

export function fromExportRows(rows: ExportRow[]): { nodes: TreeNode[], links: TreeLink[] } {
  if (!rows.length) return { nodes: [], links: [] };
  const fromKey = findStringColumn(rows, ['from', 'source']);
  const branchKey = findColumn(rows, ['branch', 'label', 'to', 'target'], v => typeof v === 'string');
  const probKey = findColumn(rows, ['probability', 'prob'], v => typeof v === 'string');
  const payoffKey = findNumericColumn(rows, ['payoff', 'payoff ($m)', 'value', 'amount']);
  const typeKey = findColumn(rows, ['node type', 'type'], v => typeof v === 'string');
  if (!fromKey || !branchKey) return { nodes: [], links: [] };

  const nodeSet = new Set<string>();
  const links: TreeLink[] = rows.map(row => {
    const s = String(row[fromKey] ?? '');
    const t = String(row[branchKey] ?? '');
    nodeSet.add(s);
    nodeSet.add(t);
    return {
      sourceId: s,
      targetId: t,
      label: t,
      probability: probKey ? String(row[probKey] ?? '') || undefined : undefined,
    };
  });

  const nodeArray = Array.from(nodeSet);
  const count = nodeArray.length;
  const nodes: TreeNode[] = nodeArray.map((label, i) => ({
    id: label,
    label,
    type: (typeKey
      ? (String(rows.find(r => String(r[branchKey] ?? '') === label)?.[typeKey] ?? 'outcome') as NodeType)
      : 'outcome'),
    nx: (i + 1) / (count + 1),
    ny: (i + 1) / (count + 1),
    value: payoffKey
      ? Number(rows.find(r => String(r[branchKey] ?? '') === label)?.[payoffKey] ?? 0) || undefined
      : undefined,
  }));

  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const parsed = fromExportRows(extRows);
    const nodes = parsed.nodes;
    const links = parsed.links;
    return {
      decisionTreeNodes: nodes,
      decisionTreeLinks: links,
      nodeById: new Map(nodes.map((n) => [n.id, n])),
    };
  }
  return {
    decisionTreeNodes,
    decisionTreeLinks,
    nodeById: new Map(decisionTreeNodes.map((n) => [n.id, n])),
  };
}
