"use client";

import { useMemo } from "react";
import { Position, type Node as FlowNode, type Edge } from "@xyflow/react";
import { ztris } from "@/lib/ztris-palette";

interface ProjectNode {
  id: string;
  name: string;
  tier: number;
  type: string;
  parentNodeId: string | null;
  unit: string | null;
  hiddenTable: boolean;
  hiddenNode: boolean;
  sceneries: Array<{ years: unknown }>;
}

interface UseTreeLayoutParams {
  projectNodes: ProjectNode[];
  hiddenNodes: Set<string>;
  selectedNodeId: string | null;
  constantColor: string;
  selectedScenery: number;
  currentYear: number;
  calculatedMap: Map<string, { name: string; years: Record<string, number | null> }[]>;
  getNodeValue: (node: ProjectNode) => number;
  onSelectNode: (id: string) => void;
  onAddChild: (parentId: string) => void;
  onEditNode: (id: string) => void;
  onHideNode: (id: string) => void;
  onShowNode: (id: string) => void;
}

export function useTreeLayout({
  projectNodes,
  hiddenNodes,
  selectedNodeId,
  constantColor,
  selectedScenery,
  currentYear,
  calculatedMap,
  getNodeValue,
  onSelectNode,
  onAddChild,
  onEditNode,
  onHideNode,
  onShowNode,
}: UseTreeLayoutParams) {
  return useMemo(() => {
    const nodes: FlowNode[] = [];
    const edges: Edge[] = [];

    const visibleNodes = projectNodes.filter((n) => !hiddenNodes.has(n.id));
    const childrenOf = new Map<string | null, typeof visibleNodes>();
    for (const node of visibleNodes) {
      const pid = node.parentNodeId;
      if (!childrenOf.has(pid)) childrenOf.set(pid, []);
      childrenOf.get(pid)!.push(node);
    }

    const tierSet = new Set(visibleNodes.map((n) => n.tier));
    const sortedTiers = [...tierSet].sort((a, b) => a - b);
    const tierXMap = new Map(sortedTiers.map((t, i) => [t, i * 280]));

    const NODE_GAP = 100;
    const nodeYMap = new Map<string, number>();

    function layoutSubtree(nodeId: string, startY: number): number {
      const children = childrenOf.get(nodeId) ?? [];
      if (children.length === 0) {
        nodeYMap.set(nodeId, startY);
        return 70;
      }
      let currentY = startY;
      for (let i = 0; i < children.length; i++) {
        const subtreeHeight = layoutSubtree(children[i].id, currentY);
        currentY += subtreeHeight + (i < children.length - 1 ? NODE_GAP : 0);
      }
      const firstChildY = nodeYMap.get(children[0].id)!;
      const lastChildY = nodeYMap.get(children[children.length - 1].id)!;
      nodeYMap.set(nodeId, (firstChildY + lastChildY) / 2);
      return currentY - startY;
    }

    const roots = visibleNodes.filter(
      (n) => n.parentNodeId === null || !visibleNodes.some((v) => v.id === n.parentNodeId)
    );
    let globalY = 0;
    for (const root of roots) {
      const height = layoutSubtree(root.id, globalY);
      globalY += height + NODE_GAP;
    }

    for (const node of visibleNodes) {
      const value = getNodeValue(node);
      const hiddenChildCount = projectNodes.filter(
        (n) => n.parentNodeId === node.id && hiddenNodes.has(n.id)
      ).length;

      nodes.push({
        id: String(node.id),
        type: "financial",
        position: {
          x: tierXMap.get(node.tier) ?? 0,
          y: nodeYMap.get(node.id) ?? 0,
        },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        data: {
          label: node.name,
          value,
          type: node.type,
          unit: node.unit,
          tier: node.tier,
          nodeId: node.id,
          selected: selectedNodeId === node.id,
          constantColor: node.type === "CONSTANT" ? constantColor : undefined,
          hiddenChildCount,
          onSelect: () => onSelectNode(node.id),
          onAddChild: () => onAddChild(node.id),
          onEdit: () => onEditNode(node.id),
          onHide: () => onHideNode(node.id),
          onShow: () => onShowNode(node.id),
        },
      });

      if (node.parentNodeId && !hiddenNodes.has(node.parentNodeId)) {
        edges.push({
          id: `e-${node.parentNodeId}-${node.id}`,
          source: String(node.parentNodeId),
          target: String(node.id),
          type: "smoothstep",
          style: { stroke: ztris.chart.edge, strokeWidth: 2 },
        });
      }
    }

    return { flowNodes: nodes, flowEdges: edges };
  }, [projectNodes, selectedScenery, currentYear, selectedNodeId, hiddenNodes, constantColor, calculatedMap]);
}
