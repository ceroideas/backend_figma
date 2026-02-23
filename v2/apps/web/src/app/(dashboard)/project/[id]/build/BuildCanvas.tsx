"use client";

import { useRef, useCallback, useEffect, useState, useMemo } from "react";
import {
  ReactFlow,
  Background,
  useNodesState,
  useEdgesState,
  useReactFlow,
  Position,
  Panel,
  type Node as FlowNode,
  type Edge,
  type Viewport,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { FinancialNode } from "@/components/node/financial-node";
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize2,
  Eye,
  EyeOff,
} from "lucide-react";
import { toPng } from "html-to-image";
import { createLogger } from "@ztris/shared";

const log = createLogger("web:build-canvas");

const nodeTypes = { financial: FinancialNode };

interface ProjectNode {
  id: number;
  name: string;
  tier: number;
  type: string;
  parentNodeId: number | null;
  unit: string | null;
  hiddenTable: boolean;
  hiddenNode: boolean;
  sceneries: Array<{ years: unknown }>;
}

interface BuildCanvasProps {
  projectId: number;
  nodes: ProjectNode[];
  position: Record<string, { x: number; y: number }> | null;
  constantColor: string;
  selectedScenery: number;
  currentYear: number;
  selectedNodeId: number | null;
  hiddenNodes: Set<number>;
  calculatedMap: Map<number, { name: string; years: Record<string, number | null> }[]>;
  onSelectNode: (id: number) => void;
  onAddChild: (parentId: number) => void;
  onEditNode: (id: number) => void;
  onHideNode: (id: number) => void;
  onShowNode: (id: number) => void;
  onSavePosition: (positions: Record<string, { x: number; y: number }>) => void;
  onSaveZoom: (zoom: number) => void;
  onSaveThumb: (dataUrl: string) => void;
}

export function BuildCanvas({
  projectId,
  nodes: projectNodes,
  position: savedPositions,
  constantColor,
  selectedScenery,
  currentYear,
  selectedNodeId,
  hiddenNodes,
  calculatedMap,
  onSelectNode,
  onAddChild,
  onEditNode,
  onHideNode,
  onShowNode,
  onSavePosition,
  onSaveZoom,
  onSaveThumb,
}: BuildCanvasProps) {
  const flowRef = useRef<HTMLDivElement>(null);
  const captureRef = useRef<HTMLDivElement>(null);
  const reactFlowInstance = useReactFlow();
  const zoomTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);
  const [selectedTierLv, setSelectedTierLv] = useState<string>("#");

  useEffect(() => {
    const onFullScreenChange = () => setIsFullScreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFullScreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullScreenChange);
  }, []);

  function getNodeValue(node: ProjectNode): number {
    if (node.type === "VARIABLE") {
      const calculated = calculatedMap.get(node.id);
      if (calculated && calculated[selectedScenery]) {
        return (calculated[selectedScenery].years[String(currentYear)] as number) ?? 0;
      }
      return 0;
    }
    const scenery = node.sceneries[selectedScenery];
    if (!scenery) return 0;
    const yearsData = (scenery.years as Record<string, number>) ?? {};
    return yearsData[String(currentYear)] ?? 0;
  }

  const handleViewportChange = useCallback(
    (viewport: Viewport) => {
      if (!Number.isFinite(viewport.zoom)) return;
      if (zoomTimeoutRef.current) clearTimeout(zoomTimeoutRef.current);
      zoomTimeoutRef.current = setTimeout(() => {
        onSaveZoom(viewport.zoom);
      }, 500);
    },
    [onSaveZoom]
  );

  const handleNodeDragStop = useCallback(
    (_event: React.MouseEvent, node: FlowNode) => {
      if (!Number.isFinite(node.position.x) || !Number.isFinite(node.position.y)) return;
      const existing = savedPositions ?? {};
      const updated = { ...existing, [node.id]: node.position };
      onSavePosition(updated);
    },
    [savedPositions, onSavePosition]
  );

  // Branch visibility functions
  function hideNodeAndDescendants(nodeId: number) {
    onHideNode(nodeId);
  }

  function showNodeAndDescendants(nodeId: number) {
    onShowNode(nodeId);
  }

  function toggleBranchVisibility(nodeId: number) {
    if (hiddenNodes.has(nodeId)) {
      onShowNode(nodeId);
    } else {
      onHideNode(nodeId);
    }
  }

  // Build flow nodes and edges
  const { flowNodes, flowEdges } = useMemo(() => {
    const nodes: FlowNode[] = [];
    const edges: Edge[] = [];

    const visibleNodes = projectNodes.filter((n) => !hiddenNodes.has(n.id));
    const childrenOf = new Map<number | null, typeof visibleNodes>();
    for (const node of visibleNodes) {
      const pid = node.parentNodeId;
      if (!childrenOf.has(pid)) childrenOf.set(pid, []);
      childrenOf.get(pid)!.push(node);
    }

    const tierSet = new Set(visibleNodes.map((n) => n.tier));
    const sortedTiers = [...tierSet].sort((a, b) => a - b);
    const tierXMap = new Map(sortedTiers.map((t, i) => [t, i * 280]));

    const NODE_GAP = 100;
    const nodeYMap = new Map<number, number>();

    function layoutSubtree(nodeId: number, startY: number): number {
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
          onHide: () => hideNodeAndDescendants(node.id),
          onShow: () => showNodeAndDescendants(node.id),
        },
      });

      if (node.parentNodeId && !hiddenNodes.has(node.parentNodeId)) {
        edges.push({
          id: `e-${node.parentNodeId}-${node.id}`,
          source: String(node.parentNodeId),
          target: String(node.id),
          type: "smoothstep",
          style: { stroke: "#8c64b1", strokeWidth: 2 },
        });
      }
    }

    return { flowNodes: nodes, flowEdges: edges };
  }, [projectNodes, selectedScenery, currentYear, selectedNodeId, hiddenNodes, constantColor, calculatedMap]);

  const [nodes, setNodes, onNodesChange] = useNodesState(flowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(flowEdges);

  useEffect(() => {
    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [flowNodes, flowEdges, setNodes, setEdges]);

  const hasFitRef = useRef(false);
  useEffect(() => {
    if (flowNodes.length > 0 && !hasFitRef.current) {
      hasFitRef.current = true;
      requestAnimationFrame(() => {
        reactFlowInstance.fitView({ duration: 300 });
      });
    }
  }, [flowNodes, reactFlowInstance]);

  const tierLevels = useMemo(() => {
    const tiers = new Set(projectNodes.map((n) => n.tier));
    return [...tiers].sort((a, b) => a - b);
  }, [projectNodes]);

  function hideTierAll(tierStr: string) {
    setSelectedTierLv(tierStr);
    if (tierStr === "#") return;
    const tierLv = parseInt(tierStr);
    const nodesAtTier = projectNodes.filter((n) => n.tier === tierLv);
    for (const n of nodesAtTier) {
      toggleBranchVisibility(n.id);
    }
  }

  function toggleFullScreen() {
    const elem = captureRef.current;
    if (!elem) return;
    if (!document.fullscreenElement) {
      elem.requestFullscreen().catch((err) => log.error("Error enabling full-screen", err));
    } else {
      document.exitFullscreen().catch((err) => log.error("Error exiting full-screen", err));
    }
  }

  // Expose captureThumb for parent
  const captureThumb = useCallback(async () => {
    const elem = captureRef.current;
    if (!elem) return;
    try {
      const dataUrl = await toPng(elem, {
        quality: 0.7,
        width: elem.offsetWidth,
        height: elem.offsetHeight,
        backgroundColor: "#f8fafc",
      });
      const img = new Image();
      img.src = dataUrl;
      await new Promise<void>((resolve) => { img.onload = () => resolve(); });
      const canvas = document.createElement("canvas");
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((3 * Math.PI) / 2);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        onSaveThumb(canvas.toDataURL("image/png", 0.7));
      } else {
        onSaveThumb(dataUrl);
      }
    } catch (err) {
      log.error("Thumbnail capture failed", err);
    }
  }, [onSaveThumb]);

  // Capture thumb on unmount
  useEffect(() => {
    return () => { captureThumb(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hiddenCount = hiddenNodes.size;

  if (projectNodes.length === 0) {
    return (
      <div className="mx-4">
        <div
          className="relative rounded-[30px] border overflow-hidden bg-slate-50 flex items-center justify-center"
          style={{ height: 600 }}
        >
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🌳</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No nodes yet</h3>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              Click the &quot;+&quot; button in the toolbar to create your first node and start building your financial model.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-4">
      <div
        ref={captureRef}
        className="relative rounded-[30px] border overflow-hidden bg-slate-50"
        style={{
          height: 600,
          backgroundImage: "radial-gradient(circle, #e0e0e0 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        <div
          className="absolute top-5 left-5 z-10 px-3 py-2 bg-[#f6f8fc] rounded-2xl shadow cursor-pointer hover:bg-[#edf0f7]"
          onClick={() => reactFlowInstance.fitView({ duration: 300 })}
        >
          <Minimize2 className="h-5 w-5 text-[#000f55]" />
        </div>

        <div
          className="absolute top-5 right-5 z-10 flex items-center gap-3 px-3 py-2 bg-[#f6f8fc] rounded-2xl shadow cursor-pointer hover:bg-[#edf0f7]"
          onClick={() => !isFullScreen && setShowBranchModal(true)}
        >
          <EyeOff className="h-5 w-5 text-[#000f55]" />
          <span className="text-sm font-semibold text-[#000f55]">
            {hiddenCount} Hidden branches
          </span>
        </div>

        <div ref={flowRef} className="w-full h-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeDragStop={handleNodeDragStop}
            onViewportChange={handleViewportChange}
            nodeTypes={nodeTypes}
            defaultViewport={{ x: 0, y: 0, zoom: 1 }}
            minZoom={0.1}
            maxZoom={3}
          >
            <Background />
            <Panel position="bottom-right">
              <div className="flex flex-col gap-2 mr-2 mb-2">
                <button
                  onClick={() => reactFlowInstance.zoomIn({ duration: 200 })}
                  className="p-2 bg-white rounded shadow hover:bg-gray-50"
                >
                  <ZoomIn className="h-5 w-5" />
                </button>
                <button
                  onClick={toggleFullScreen}
                  className="p-2 bg-white rounded shadow hover:bg-gray-50"
                >
                  {isFullScreen ? <Minimize2 className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                </button>
                <button
                  onClick={() => reactFlowInstance.zoomOut({ duration: 200 })}
                  className="p-2 bg-white rounded shadow hover:bg-gray-50"
                >
                  <ZoomOut className="h-5 w-5" />
                </button>
              </div>
            </Panel>
          </ReactFlow>
        </div>
      </div>

      {/* Branch modal */}
      {showBranchModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-end pt-24 pr-8">
          <div className="w-[350px] bg-white rounded-2xl shadow-lg border">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="font-bold text-lg">Branches</h3>
              <button
                onClick={() => setShowBranchModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                &times;
              </button>
            </div>
            <div className="p-4 max-h-[calc(100vh-200px)] overflow-y-auto">
              <select
                value={selectedTierLv}
                onChange={(e) => hideTierAll(e.target.value)}
                className="w-4/5 mx-auto block rounded-2xl border px-3 py-2 text-center text-[#000f55] mb-4"
              >
                <option value="#">View all</option>
                {tierLevels.map((t) => (
                  <option key={t} value={t}>Tier {t}</option>
                ))}
              </select>
              <div className="space-y-2">
                {projectNodes.map((node) => (
                  <div
                    key={node.id}
                    onClick={() => toggleBranchVisibility(node.id)}
                    className="flex items-center justify-between p-2 rounded-2xl shadow-sm cursor-pointer hover:bg-accent"
                  >
                    <div className="flex items-center gap-3">
                      {hiddenNodes.has(node.id) ? (
                        <EyeOff className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <Eye className="h-5 w-5 text-foreground" />
                      )}
                      <span
                        className={`text-sm ${hiddenNodes.has(node.id) ? "text-muted-foreground" : "text-foreground"}`}
                        style={{ width: 200 }}
                      >
                        {node.name}
                      </span>
                    </div>
                    <div className="px-2 py-1 bg-purple-100 rounded-lg">
                      <span className="text-sm font-medium text-purple-700">L{node.tier}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between px-4 py-3 border-t gap-2">
              <button onClick={() => setShowBranchModal(false)} className="flex-1 h-9 rounded-3xl border text-sm font-bold">
                Cancel
              </button>
              <button onClick={() => setShowBranchModal(false)} className="flex-1 h-9 rounded-3xl bg-[#000f55] text-white text-sm font-bold">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
