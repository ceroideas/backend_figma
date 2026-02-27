"use client";

import { useMemo } from "react";

interface NodeData {
  id: string;
  name: string;
  tier: number;
  type: string;
  parentNodeId: string | null;
  unit: string | null;
  formula: unknown;
}

interface NodeTreeMiniProps {
  nodes: NodeData[];
  projectName?: string;
}

export function NodeTreeMini({ nodes, projectName }: NodeTreeMiniProps) {
  const tree = useMemo(() => buildTree(nodes), [nodes]);

  if (nodes.length === 0) {
    return (
      <div className="text-xs text-muted-foreground italic my-2">
        No nodes in this project.
      </div>
    );
  }

  return (
    <div className="my-2 rounded-lg border bg-card p-3 max-h-[400px] overflow-auto">
      {projectName && (
        <div className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
          {projectName}
        </div>
      )}
      <div className="space-y-0.5">
        {tree.map((node) => (
          <TreeNode key={node.id} node={node} depth={0} />
        ))}
      </div>
      <div className="text-[10px] text-muted-foreground mt-2 pt-2 border-t">
        {nodes.length} nodes
      </div>
    </div>
  );
}

interface TreeNodeItem extends NodeData {
  children: TreeNodeItem[];
}

function TreeNode({ node, depth }: { node: TreeNodeItem; depth: number }) {
  const isConstant = node.type === "CONSTANT";

  return (
    <div>
      <div
        className="flex items-center gap-1.5 py-0.5 text-xs"
        style={{ paddingLeft: depth * 16 }}
      >
        {node.children.length > 0 && (
          <span className="text-muted-foreground/50">
            {depth === 0 ? "●" : "├"}
          </span>
        )}
        <span
          className={`inline-block w-1.5 h-1.5 rounded-full flex-shrink-0 ${
            isConstant ? "bg-blue-400" : "bg-amber-400"
          }`}
        />
        <span className="font-medium truncate">{node.name}</span>
        <span className="text-[10px] text-muted-foreground">
          {isConstant ? "C" : "V"}
        </span>
        {isConstant && node.unit && (
          <span className="text-[10px] text-muted-foreground ml-auto">
            {node.unit}
          </span>
        )}
      </div>
      {node.children.map((child) => (
        <TreeNode key={child.id} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

function buildTree(nodes: NodeData[]): TreeNodeItem[] {
  const map = new Map<string, TreeNodeItem>();
  for (const n of nodes) {
    map.set(n.id, { ...n, children: [] });
  }

  const roots: TreeNodeItem[] = [];
  for (const item of map.values()) {
    if (item.parentNodeId && map.has(item.parentNodeId)) {
      map.get(item.parentNodeId)!.children.push(item);
    } else {
      roots.push(item);
    }
  }

  return roots;
}
