import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface TreeLayoutDatum {
  id: string;
  name: string;
  role: string;
  level: number;
  parentId: string | null;
}

/** @deprecated Use TreeLayoutDatum */
export type TreeNode = TreeLayoutDatum;

/** Org chart with 4 levels, ~15 nodes total. */
export const treeLayoutData: TreeLayoutDatum[] = [
  // Level 0
  { id: 'ceo', name: 'A. Chen', role: 'CEO', level: 0, parentId: null },
  // Level 1
  { id: 'vp-eng', name: 'B. Kumar', role: 'VP Engineering', level: 1, parentId: 'ceo' },
  { id: 'vp-mkt', name: 'C. Park', role: 'VP Marketing', level: 1, parentId: 'ceo' },
  { id: 'vp-ops', name: 'D. Silva', role: 'VP Operations', level: 1, parentId: 'ceo' },
  // Level 2
  { id: 'dir-fe', name: 'E. Johal', role: 'Dir. Frontend', level: 2, parentId: 'vp-eng' },
  { id: 'dir-be', name: 'F. Rossi', role: 'Dir. Backend', level: 2, parentId: 'vp-eng' },
  { id: 'dir-brand', name: 'G. Obi', role: 'Dir. Brand', level: 2, parentId: 'vp-mkt' },
  { id: 'dir-growth', name: 'H. Tanaka', role: 'Dir. Growth', level: 2, parentId: 'vp-mkt' },
  { id: 'dir-supply', name: 'I. Lopez', role: 'Dir. Supply Chain', level: 2, parentId: 'vp-ops' },
  { id: 'dir-hr', name: 'J. Patel', role: 'Dir. HR', level: 2, parentId: 'vp-ops' },
  // Level 3
  { id: 'mgr-react', name: 'K. Nguyen', role: 'Mgr. React', level: 3, parentId: 'dir-fe' },
  { id: 'mgr-design', name: 'L. Muller', role: 'Mgr. Design', level: 3, parentId: 'dir-fe' },
  { id: 'mgr-api', name: 'M. Davis', role: 'Mgr. API', level: 3, parentId: 'dir-be' },
  { id: 'mgr-seo', name: 'N. Kim', role: 'Mgr. SEO', level: 3, parentId: 'dir-growth' },
  { id: 'mgr-logistics', name: 'O. Weber', role: 'Mgr. Logistics', level: 3, parentId: 'dir-supply' },
];

export interface Link {
  sourceId: string;
  targetId: string;
}

export const treeLinks: Link[] = treeLayoutData
  .filter((n) => n.parentId !== null)
  .map((n) => ({ sourceId: n.parentId!, targetId: n.id }));

/** Unique levels present in the tree. */
export const levels = [...new Set(treeLayoutData.map((n) => n.level))].sort();

/**
 * Pre-compute (x, y) positions using a simple top-down layout.
 * x: spread children evenly across width (0-1 normalised).
 * y: level / (maxLevel) normalised.
 */
export interface PositionedNode extends TreeLayoutDatum {
  nx: number; // normalised x [0, 1]
  ny: number; // normalised y [0, 1]
}

function layoutTree(nodes: TreeLayoutDatum[]): PositionedNode[] {
  const maxLevel = Math.max(...nodes.map((n) => n.level));
  const byLevel: Map<number, TreeLayoutDatum[]> = new Map();

  for (const n of nodes) {
    if (!byLevel.has(n.level)) byLevel.set(n.level, []);
    byLevel.get(n.level)!.push(n);
  }

  const positioned: Map<string, PositionedNode> = new Map();

  // Position root
  const roots = byLevel.get(0) ?? [];
  roots.forEach((r, i) => {
    positioned.set(r.id, {
      ...r,
      nx: (i + 1) / (roots.length + 1),
      ny: 0,
    });
  });

  // Position each subsequent level
  for (let lvl = 1; lvl <= maxLevel; lvl++) {
    const nodesAtLevel = byLevel.get(lvl) ?? [];

    // Group children by parent
    const parentGroups: Map<string, TreeLayoutDatum[]> = new Map();
    for (const n of nodesAtLevel) {
      if (!parentGroups.has(n.parentId!)) parentGroups.set(n.parentId!, []);
      parentGroups.get(n.parentId!)!.push(n);
    }

    // For each parent, distribute children centered under parent
    const levelWidth = 1 / (nodesAtLevel.length + 1);
    let idx = 0;
    // Sort parents by their x position for consistent ordering
    const sortedParents = [...parentGroups.keys()].sort(
      (a, b) => (positioned.get(a)?.nx ?? 0) - (positioned.get(b)?.nx ?? 0),
    );

    for (const parentId of sortedParents) {
      const children = parentGroups.get(parentId)!;
      for (const child of children) {
        idx++;
        positioned.set(child.id, {
          ...child,
          nx: idx * levelWidth,
          ny: lvl / maxLevel,
        });
      }
    }
  }

  return nodes.map((n) => positioned.get(n.id)!);
}

export const positionedNodes: PositionedNode[] = layoutTree(treeLayoutData);

export const nodeById: Map<string, PositionedNode> = new Map(
  positionedNodes.map((n) => [n.id, n]),
);

export function toExportRows(): ExportRow[] {
  return treeLayoutData.map((n) => ({
    Id: n.id,
    Name: n.name,
    Role: n.role,
    Level: n.level,
    ParentId: n.parentId ?? '',
  }));
}

export function fromExportRows(rows: ExportRow[]): { nodes: TreeLayoutDatum[], links: Link[] } {
  if (!rows.length) return { nodes: [], links: [] };
  const idKey = findStringColumn(rows, ['id']);
  const nameKey = findColumn(rows, ['name', 'label'], v => typeof v === 'string');
  const roleKey = findColumn(rows, ['role', 'title', 'position'], v => typeof v === 'string');
  const levelKey = findNumericColumn(rows, ['level', 'depth']);
  const parentKey = findColumn(rows, ['parentid', 'parent', 'parent id'], v => typeof v === 'string');

  if (!nameKey && !idKey) return { nodes: [], links: [] };

  const nodes: TreeLayoutDatum[] = rows.map((row, i) => ({
    id: idKey ? String(row[idKey] ?? `node-${i}`) : `node-${i}`,
    name: nameKey ? String(row[nameKey] ?? '') : '',
    role: roleKey ? String(row[roleKey] ?? '') : '',
    level: levelKey ? Number(row[levelKey] ?? 0) || 0 : 0,
    parentId: parentKey ? (String(row[parentKey] ?? '') || null) : null,
  }));

  const links: Link[] = nodes
    .filter(n => n.parentId !== null)
    .map(n => ({ sourceId: n.parentId!, targetId: n.id }));

  return { nodes, links };
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const parsed = fromExportRows(extRows);
    const nodes = layoutTree(parsed.nodes);
    const links = parsed.links;
    return {
      positionedNodes: nodes,
      treeLinks: links,
      nodeById: new Map(nodes.map((n) => [n.id, n])),
    };
  }
  return {
    positionedNodes,
    treeLinks,
    nodeById,
  };
}
