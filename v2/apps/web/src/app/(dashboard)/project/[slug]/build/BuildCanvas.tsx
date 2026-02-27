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
  Lock,
  Unlock,
  EyeOff,
  TreePine,
  ChevronRight,
  Layers,
} from "lucide-react";
import { toPng } from "html-to-image";
import { createLogger, isNodeRef } from "@ztris/shared";
import { cn } from "@/lib/utils";
import { BranchVisibilityModal } from "./BranchVisibilityModal";
import { OntologyPanel } from "./OntologyPanel";

const log = createLogger("web:build-canvas");

const nodeTypes = { financial: FinancialNode };

interface ProjectNode {
  id: string;
  name: string;
  tier: number;
  type: string;
  parentNodeId: string | null;
  unit: string | null;
  hiddenTable: boolean;
  hiddenNode: boolean;
  formula?: unknown[] | null;
  sceneries: Array<{ years: unknown }>;
  subsystem?: { id: string; name: string; color: string } | null;
}

interface SubsystemData {
  id: string;
  name: string;
  description: string | null;
  color: string;
  sortOrder: number;
  behavior?: string | null;
  coreNodeId?: string | null;
  coreNode?: { id: string; name: string } | null;
  _count: { nodes: number };
}

interface BuildCanvasProps {
  projectId: string;
  nodes: ProjectNode[];
  position: Record<string, { x: number; y: number }> | null;
  constantColor: string;
  selectedScenery: number;
  currentYear: number;
  selectedNodeId: string | null;
  hiddenNodes: Set<string>;
  calculatedMap: Map<string, { name: string; years: Record<string, number | null> }[]>;
  activeSubsystemId?: string | null;
  showOntologyPanel?: boolean;
  subsystems?: SubsystemData[];
  externalDependencyCounts?: Map<string, number>;
  onSelectSubsystem?: (id: string | null) => void;
  onCreateSubsystem?: (name: string, color: string, behavior?: string) => void;
  onUpdateSubsystem?: (id: string, data: { name?: string; color?: string; description?: string; behavior?: string }) => void;
  onDeleteSubsystem?: (id: string) => void;
  onSelectNode: (id: string) => void;
  onAddChild: (parentId: string) => void;
  onEditNode: (id: string) => void;
  onHideNode: (id: string) => void;
  onShowNode: (id: string) => void;
  onSavePosition: (positions: Record<string, { x: number; y: number }>) => void;
  onSaveZoom: (zoom: number) => void;
  onSaveThumb: (dataUrl: string) => void;
}

const CTRL_BTN =
  "flex items-center justify-center w-8 h-8 rounded-lg text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 transition-colors";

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
  activeSubsystemId,
  showOntologyPanel,
  subsystems,
  externalDependencyCounts,
  onSelectSubsystem,
  onCreateSubsystem,
  onUpdateSubsystem,
  onDeleteSubsystem,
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
  const [locked, setLocked] = useState(false);
  const [showControls, setShowControls] = useState(true);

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
      if (locked) return;
      if (!Number.isFinite(node.position.x) || !Number.isFinite(node.position.y)) return;
      const existing = savedPositions ?? {};
      const updated = { ...existing, [node.id]: node.position };
      onSavePosition(updated);
    },
    [locked, savedPositions, onSavePosition]
  );

  function toggleBranchVisibility(nodeId: string) {
    if (hiddenNodes.has(nodeId)) {
      onShowNode(nodeId);
    } else {
      onHideNode(nodeId);
    }
  }

  // Build flow nodes and edges — condensed spacing
  const { flowNodes, flowEdges } = useMemo(() => {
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
    const tierXMap = new Map(sortedTiers.map((t, i) => [t, i * 240]));

    const NODE_GAP = 36;
    const nodeYMap = new Map<string, number>();

    function layoutSubtree(nodeId: string, startY: number): number {
      const children = childrenOf.get(nodeId) ?? [];
      if (children.length === 0) {
        nodeYMap.set(nodeId, startY);
        return 48;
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

    // Build a lookup from node id → node for dependency resolution
    const nodeById = new Map(visibleNodes.map((n) => [n.id, n]));

    // Compute cross-subsystem dependency edges + external source set
    const externalSourceIds = new Set<string>();

    if (activeSubsystemId) {
      for (const node of visibleNodes) {
        if (node.type !== "VARIABLE" || node.subsystem?.id !== activeSubsystemId) continue;
        if (!Array.isArray(node.formula)) continue;
        for (const token of node.formula) {
          if (typeof token !== "string" || !isNodeRef(token)) continue;
          const sourceNode = nodeById.get(token);
          if (sourceNode && sourceNode.subsystem?.id && sourceNode.subsystem.id !== activeSubsystemId) {
            externalSourceIds.add(token);
            edges.push({
              id: `dep-${token}-${node.id}`,
              source: token,
              target: node.id,
              type: "default",
              animated: true,
              style: {
                stroke: sourceNode.subsystem.color,
                strokeWidth: 2,
                strokeDasharray: "6 3",
                opacity: 0.7,
              },
            });
          }
        }
      }
    }

    // Build a set of core node IDs for fast lookup
    const coreNodeIds = new Set<string>();
    if (subsystems) {
      for (const sub of subsystems) {
        if (sub.coreNodeId) coreNodeIds.add(sub.coreNodeId);
      }
    }

    for (const node of visibleNodes) {
      const value = getNodeValue(node);
      const hiddenChildCount = projectNodes.filter(
        (n) => n.parentNodeId === node.id && hiddenNodes.has(n.id)
      ).length;

      const nodeSubsystemColor = node.subsystem?.color ?? undefined;
      const isInActiveSubsystem = node.subsystem?.id === activeSubsystemId;
      const isExtSource = externalSourceIds.has(node.id);
      const isDimmed = activeSubsystemId != null && !isInActiveSubsystem && !isExtSource;
      const isExtDimmed = activeSubsystemId != null && !isInActiveSubsystem && isExtSource;
      const isCoreNode = coreNodeIds.has(node.id);
      const activeOntologyGlow = activeSubsystemId != null && isInActiveSubsystem;

      nodes.push({
        id: node.id,
        type: "financial",
        position: {
          x: tierXMap.get(node.tier) ?? 0,
          y: nodeYMap.get(node.id) ?? 0,
        },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        draggable: !locked,
        style: isDimmed
          ? { opacity: 0.3, transition: "opacity 200ms" }
          : isExtDimmed
            ? { opacity: 0.7, transition: "opacity 200ms" }
            : { transition: "opacity 200ms" },
        data: {
          label: node.name,
          value,
          type: node.type,
          unit: node.unit,
          tier: node.tier,
          nodeId: node.id,
          selected: selectedNodeId === node.id,
          constantColor: node.type === "CONSTANT" ? constantColor : undefined,
          groupColor: nodeSubsystemColor,
          hiddenChildCount,
          isExternalSource: isExtSource,
          isCoreNode,
          role: (node as any).role ?? null,
          activeOntologyGlow,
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
          source: node.parentNodeId,
          target: node.id,
          type: "smoothstep",
          style: { stroke: "#a3a3a3", strokeWidth: 1.5 },
          data: { pathOptions: { borderRadius: 0 } },
        });
      }
    }

    return { flowNodes: nodes, flowEdges: edges };
  }, [projectNodes, selectedScenery, currentYear, selectedNodeId, hiddenNodes, constantColor, calculatedMap, locked, activeSubsystemId, subsystems]);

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

  // Zoom-to-fit when an ontology is selected
  const prevSubsystemRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (prevSubsystemRef.current === undefined) {
      prevSubsystemRef.current = activeSubsystemId;
      return;
    }
    prevSubsystemRef.current = activeSubsystemId;

    if (!reactFlowInstance) return;
    if (activeSubsystemId) {
      const relevantIds = flowNodes
        .filter(
          (n) =>
            (n.data as any)?.groupColor !== undefined &&
            projectNodes.some(
              (pn) =>
                pn.id === n.id &&
                (pn.subsystem?.id === activeSubsystemId ||
                  (n.data as any)?.isExternalSource)
            )
        )
        .map((n) => ({ id: n.id }));
      if (relevantIds.length > 0) {
        reactFlowInstance.fitView({
          nodes: relevantIds,
          padding: 0.3,
          duration: 600,
        });
      }
    } else {
      reactFlowInstance.fitView({ padding: 0.2, duration: 400 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSubsystemId]);

  // Compute background glow region for active ontology — uses live `nodes` state
  // so the region tracks drag positions in real-time
  const glowRegion = useMemo(() => {
    if (!activeSubsystemId) return null;
    const liveNodes = nodes.length > 0 ? nodes : flowNodes;
    const activeNodeIds = new Set(
      projectNodes
        .filter((pn) => pn.subsystem?.id === activeSubsystemId)
        .map((pn) => pn.id)
    );
    const activeNodes = liveNodes.filter((n) => activeNodeIds.has(n.id));
    if (activeNodes.length === 0) return null;

    const activeSub = subsystems?.find((s) => s.id === activeSubsystemId);
    if (!activeSub) return null;

    const pad = 48;
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const n of activeNodes) {
      const isCoreNode = activeSub.coreNodeId === n.id;
      const w = isCoreNode ? 180 : 160;
      const h = isCoreNode ? 58 : 52;
      minX = Math.min(minX, n.position.x - pad);
      minY = Math.min(minY, n.position.y - pad);
      maxX = Math.max(maxX, n.position.x + w + pad);
      maxY = Math.max(maxY, n.position.y + h + pad);
    }

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
      color: activeSub.color,
      name: activeSub.name,
    };
  }, [activeSubsystemId, nodes, flowNodes, projectNodes, subsystems]);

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

  const captureThumb = useCallback(async () => {
    const elem = captureRef.current;
    if (!elem) return;
    try {
      const dataUrl = await toPng(elem, {
        quality: 0.7,
        width: elem.offsetWidth,
        height: elem.offsetHeight,
        backgroundColor: "#fafafa",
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

  useEffect(() => {
    return () => { captureThumb(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hiddenCount = hiddenNodes.size;

  if (projectNodes.length === 0) {
    return (
      <div className="flex-1 min-h-0 mx-5 mb-3">
        <div className="relative h-full rounded-2xl border border-neutral-200/60 overflow-hidden bg-neutral-50 flex items-center justify-center">
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-neutral-100 flex items-center justify-center mx-auto mb-5">
              <TreePine className="h-8 w-8 text-neutral-300" />
            </div>
            <h3 className="text-lg font-semibold text-neutral-700 mb-2">No nodes yet</h3>
            <p className="text-sm text-neutral-400 max-w-xs mx-auto">
              Click &quot;New tree&quot; to create your first node and start building your financial model.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 mx-5 mb-3">
      <div
        ref={captureRef}
        className="relative h-full rounded-2xl border border-neutral-200/60 overflow-hidden bg-neutral-50/80"
      >
        {/* Hidden branches pill — top right */}
        {hiddenCount > 0 && (
          <button
            onClick={() => setShowBranchModal(true)}
            className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/90 backdrop-blur-sm border border-neutral-200/60 shadow-sm text-neutral-500 hover:text-neutral-700 hover:bg-white transition-colors"
          >
            <EyeOff className="h-3.5 w-3.5" />
            <span className="text-[11px] font-medium">
              {hiddenCount} hidden
            </span>
          </button>
        )}

        <div ref={flowRef} className="w-full h-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeDragStop={handleNodeDragStop}
            onViewportChange={handleViewportChange}
            nodeTypes={nodeTypes}
            nodesDraggable={!locked}
            nodesConnectable={false}
            defaultViewport={{ x: 0, y: 0, zoom: 1 }}
            minZoom={0.1}
            maxZoom={3}
          >
            <Background gap={28} size={0.8} color="#e0e0e0" />

            {/* Background glow region for active ontology */}
            {glowRegion && (
              <svg
                className="react-flow__background pointer-events-none"
                style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: -1 }}
              >
                <defs>
                  <filter id="ontology-glow-outer" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="18" result="blur" />
                  </filter>
                  <filter id="ontology-glow-inner" x="-10%" y="-10%" width="120%" height="120%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                  </filter>
                  <linearGradient id={`ontology-grad-${activeSubsystemId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={glowRegion.color} stopOpacity="0.06" />
                    <stop offset="50%" stopColor={glowRegion.color} stopOpacity="0.03" />
                    <stop offset="100%" stopColor={glowRegion.color} stopOpacity="0.06" />
                  </linearGradient>
                  <linearGradient id={`ontology-stroke-${activeSubsystemId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={glowRegion.color} stopOpacity="0.25" />
                    <stop offset="50%" stopColor={glowRegion.color} stopOpacity="0.08" />
                    <stop offset="100%" stopColor={glowRegion.color} stopOpacity="0.25" />
                  </linearGradient>
                </defs>
                {/* Outer diffuse glow */}
                <rect
                  x={glowRegion.x - 12}
                  y={glowRegion.y - 12}
                  width={glowRegion.width + 24}
                  height={glowRegion.height + 24}
                  rx={28}
                  ry={28}
                  fill={glowRegion.color}
                  opacity={0.04}
                  filter="url(#ontology-glow-outer)"
                  className="transition-all duration-700"
                />
                {/* Inner soft fill */}
                <rect
                  x={glowRegion.x}
                  y={glowRegion.y}
                  width={glowRegion.width}
                  height={glowRegion.height}
                  rx={20}
                  ry={20}
                  fill={`url(#ontology-grad-${activeSubsystemId})`}
                  className="transition-all duration-500"
                />
                {/* Inner glow edge */}
                <rect
                  x={glowRegion.x + 1}
                  y={glowRegion.y + 1}
                  width={glowRegion.width - 2}
                  height={glowRegion.height - 2}
                  rx={19}
                  ry={19}
                  fill="none"
                  stroke={glowRegion.color}
                  strokeWidth={0.5}
                  opacity={0.08}
                  filter="url(#ontology-glow-inner)"
                  className="transition-all duration-500"
                />
                {/* Crisp border */}
                <rect
                  x={glowRegion.x}
                  y={glowRegion.y}
                  width={glowRegion.width}
                  height={glowRegion.height}
                  rx={20}
                  ry={20}
                  fill="none"
                  stroke={`url(#ontology-stroke-${activeSubsystemId})`}
                  strokeWidth={1.5}
                  className="transition-all duration-500"
                />
                {/* Ontology label */}
                <text
                  x={glowRegion.x + 14}
                  y={glowRegion.y + 18}
                  fill={glowRegion.color}
                  opacity={0.4}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="Inter, system-ui, sans-serif"
                  letterSpacing="0.08em"
                  className="transition-all duration-500"
                >
                  {glowRegion.name?.toUpperCase()}
                </text>
              </svg>
            )}

            {/* Floating ontology panel */}
            {showOntologyPanel && subsystems && onSelectSubsystem && onCreateSubsystem && onUpdateSubsystem && onDeleteSubsystem && (
              <OntologyPanel
                subsystems={subsystems}
                activeSubsystemId={activeSubsystemId ?? null}
                externalDependencyCounts={externalDependencyCounts}
                onSelectSubsystem={onSelectSubsystem}
                onCreate={onCreateSubsystem}
                onUpdate={onUpdateSubsystem}
                onDelete={onDeleteSubsystem}
              />
            )}

            {/* Unified control panel — bottom right */}
            <Panel position="bottom-right">
              <div className="flex items-center mr-3 mb-3">
                {/* Collapse toggle */}
                <button
                  onClick={() => setShowControls(!showControls)}
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-lg bg-white border border-neutral-200/60 shadow-sm text-neutral-400 hover:text-neutral-600 transition-all",
                    !showControls && "rounded-lg"
                  )}
                  title={showControls ? "Hide controls" : "Show controls"}
                >
                  <ChevronRight className={cn("h-3.5 w-3.5 transition-transform", showControls && "rotate-180")} />
                </button>

                {showControls && (
                  <div className="flex items-center gap-0.5 ml-1 bg-white border border-neutral-200/60 rounded-xl shadow-sm px-1 py-1">
                    {/* Lock/unlock + fit view */}
                    <button
                      onClick={() => {
                        setLocked(!locked);
                        reactFlowInstance.fitView({ duration: 300 });
                      }}
                      className={cn(
                        CTRL_BTN,
                        locked && "text-neutral-900 bg-neutral-100"
                      )}
                      title={locked ? "Unlock & fit view" : "Lock & fit view"}
                    >
                      {locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                    </button>

                    <div className="w-px h-5 bg-neutral-200/60 mx-0.5" />

                    {/* Zoom in */}
                    <button
                      onClick={() => reactFlowInstance.zoomIn({ duration: 200 })}
                      className={CTRL_BTN}
                      title="Zoom in"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>

                    {/* Zoom out */}
                    <button
                      onClick={() => reactFlowInstance.zoomOut({ duration: 200 })}
                      className={CTRL_BTN}
                      title="Zoom out"
                    >
                      <ZoomOut className="h-4 w-4" />
                    </button>

                    <div className="w-px h-5 bg-neutral-200/60 mx-0.5" />

                    {/* Tier level visibility */}
                    {tierLevels.length > 1 && (
                      <>
                        <div className="relative group/tier">
                          <button
                            className={CTRL_BTN}
                            title="Hide/show tier levels"
                          >
                            <Layers className="h-4 w-4" />
                          </button>
                          {/* Tier level dropdown */}
                          <div className="absolute bottom-full right-0 mb-1.5 opacity-0 pointer-events-none group-hover/tier:opacity-100 group-hover/tier:pointer-events-auto transition-all duration-200 z-20">
                            <div className="bg-white/95 backdrop-blur-xl border border-neutral-200/50 rounded-xl shadow-xl shadow-black/[0.06] p-1.5 min-w-[120px]">
                              <div className="px-2 py-1 text-[9px] font-bold text-neutral-400 uppercase tracking-wider">
                                Tier levels
                              </div>
                              {tierLevels.map((tier) => {
                                const tierNodeCount = projectNodes.filter((n) => n.tier === tier).length;
                                const allHidden = projectNodes
                                  .filter((n) => n.tier === tier)
                                  .every((n) => hiddenNodes.has(n.id));
                                return (
                                  <button
                                    key={tier}
                                    onClick={() => hideTierAll(String(tier))}
                                    className={cn(
                                      "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors",
                                      allHidden
                                        ? "text-neutral-300 hover:text-neutral-500 hover:bg-neutral-50"
                                        : "text-neutral-700 hover:bg-teal-50 hover:text-teal-700"
                                    )}
                                  >
                                    <span className={cn(
                                      "w-2 h-2 rounded-full",
                                      allHidden ? "bg-neutral-200" : "bg-teal-400"
                                    )} />
                                    <span>Level {tier}</span>
                                    <span className="ml-auto text-[10px] text-neutral-400 tabular-nums">{tierNodeCount}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                        <div className="w-px h-5 bg-neutral-200/60 mx-0.5" />
                      </>
                    )}

                    {/* Fullscreen */}
                    <button
                      onClick={toggleFullScreen}
                      className={CTRL_BTN}
                      title={isFullScreen ? "Exit fullscreen" : "Fullscreen"}
                    >
                      {isFullScreen ? <Minimize2 className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                    </button>
                  </div>
                )}
              </div>
            </Panel>
          </ReactFlow>
        </div>
      </div>

      <BranchVisibilityModal
        open={showBranchModal}
        projectNodes={projectNodes}
        hiddenNodes={hiddenNodes}
        tierLevels={tierLevels}
        selectedTierLv={selectedTierLv}
        onTierChange={hideTierAll}
        onToggleBranch={toggleBranchVisibility}
        onClose={() => setShowBranchModal(false)}
      />
    </div>
  );
}
