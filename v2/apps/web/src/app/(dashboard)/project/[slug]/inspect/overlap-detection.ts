import { isNodeRef } from "@ztris/shared";
import type { NodeWithSceneries } from "@ztris/shared";

export interface OverlapPair {
  ancestorId: string;
  ancestorName: string;
  descendantId: string;
  descendantName: string;
}

/**
 * Build a map of nodeId → Set of all transitive formula descendant node IDs.
 * A "descendant" here means a node referenced (directly or transitively) in the formula.
 */
export function buildFormulaDescendants(
  nodes: NodeWithSceneries[]
): Map<string, Set<string>> {
  const nodeMap = new Map<string, NodeWithSceneries>();
  for (const n of nodes) nodeMap.set(n.id, n);

  const cache = new Map<string, Set<string>>();

  function resolve(nodeId: string, visiting: Set<string>): Set<string> {
    if (cache.has(nodeId)) return cache.get(nodeId)!;
    if (visiting.has(nodeId)) return new Set(); // circular ref guard

    const node = nodeMap.get(nodeId);
    if (!node?.formula || node.formula.length === 0) {
      cache.set(nodeId, new Set());
      return cache.get(nodeId)!;
    }

    visiting.add(nodeId);

    const descendants = new Set<string>();
    for (const token of node.formula) {
      if (isNodeRef(token)) {
        if (token === nodeId) continue; // self-reference guard
        descendants.add(token);
        // Recurse into this referenced node's formula
        for (const d of resolve(token, visiting)) {
          descendants.add(d);
        }
      }
    }

    visiting.delete(nodeId);
    cache.set(nodeId, descendants);
    return descendants;
  }

  for (const node of nodes) {
    resolve(node.id, new Set());
  }

  return cache;
}

/**
 * Detect overlapping selections: cases where a selected node's formula
 * transitively references another selected node (double-counting risk).
 */
export function detectOverlaps(
  nodes: NodeWithSceneries[],
  selectedIds: Set<string>
): OverlapPair[] {
  if (selectedIds.size < 2) return [];

  const descendantsMap = buildFormulaDescendants(nodes);
  const nodeMap = new Map<string, NodeWithSceneries>();
  for (const n of nodes) nodeMap.set(n.id, n);

  const pairs: OverlapPair[] = [];
  const seen = new Set<string>();

  for (const ancestorId of selectedIds) {
    const descendants = descendantsMap.get(ancestorId);
    if (!descendants) continue;

    for (const descendantId of selectedIds) {
      if (ancestorId === descendantId) continue;
      if (!descendants.has(descendantId)) continue;

      // Deduplicate: only report each pair once (ancestor → descendant)
      const key = `${ancestorId}-${descendantId}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const ancestor = nodeMap.get(ancestorId);
      const descendant = nodeMap.get(descendantId);
      if (!ancestor || !descendant) continue;

      pairs.push({
        ancestorId,
        ancestorName: ancestor.name,
        descendantId,
        descendantName: descendant.name,
      });
    }
  }

  return pairs;
}
