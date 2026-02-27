"use client";

import { use, useState, useCallback, useMemo, useEffect } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import { trpc } from "@/lib/trpc-client";
import { NodeFormDialog } from "@/components/node/node-form-dialog";
import { UniteModal } from "@/components/scenery/unite-modal";
import {
  buildNodeMap,
  computeCalculatedValues,
  createLogger,
  isNodeRef,
  typedNodes,
  toProjectData,
  type NodeWithSceneries,
} from "@ztris/shared";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { BuildToolbar } from "./BuildToolbar";
import { BuildCanvas } from "./BuildCanvas";
import { VariablesTable } from "./VariablesTable";
import { Loader2, FolderOpen } from "lucide-react";

const log = createLogger("web:build");

export default function BuildPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <ReactFlowProvider>
      <BuildPageInner params={params} />
    </ReactFlowProvider>
  );
}

function BuildPageInner({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();

  // --- State ---
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showNodeForm, setShowNodeForm] = useState(false);
  const [parentNodeId, setParentNodeId] = useState<string | null>(null);
  const [editVariable, setEditVariable] = useState(false);
  const [selectedScenery, setSelectedScenery] = useState(0);
  const [currentYearIndex, setCurrentYearIndex] = useState(0);
  const [hiddenNodes, setHiddenNodes] = useState<Set<string>>(new Set());
  const [showUniteModal, setShowUniteModal] = useState(false);
  const [uniteNodeId, setUniteNodeId] = useState<string | null>(null);
  const [showOntologyPanel, setShowOntologyPanel] = useState(false);
  const [activeSubsystemId, setActiveSubsystemId] = useState<string | null>(null);

  // --- Data fetching ---
  const utils = trpc.useUtils();
  const { data: project, isLoading } = trpc.project.getBySlug.useQuery({ slug });
  const { data: subsystems = [] } = trpc.subsystem.list.useQuery(
    { projectId: project?.id! },
    { enabled: !!project?.id }
  );

  // --- Mutations ---
  const savePositionMut = trpc.project.savePosition.useMutation();
  const saveZoomMut = trpc.project.saveZoom.useMutation();
  const updateThumbMut = trpc.project.updateThumb.useMutation();
  const setHiddenTableMut = trpc.node.setHiddenTable.useMutation({
    onSuccess: () => utils.project.getBySlug.invalidate({ slug }),
  });
  const importProjectMut = trpc.project.import.useMutation({
    onSuccess: () => {
      utils.project.getBySlug.invalidate({ slug });
      toast.success("Project uploaded successfully");
    },
    onError: (err) => toast.error(`Upload error: ${err.message}`),
  });

  // Subsystem mutations
  const invalidateSubsystems = () => {
    if (project?.id) utils.subsystem.list.invalidate({ projectId: project.id });
    utils.project.getBySlug.invalidate({ slug });
  };
  const createSubsystemMut = trpc.subsystem.create.useMutation({ onSuccess: invalidateSubsystems });
  const updateSubsystemMut = trpc.subsystem.update.useMutation({ onSuccess: invalidateSubsystems });
  const deleteSubsystemMut = trpc.subsystem.delete.useMutation({ onSuccess: () => {
    invalidateSubsystems();
    if (activeSubsystemId !== null) setActiveSubsystemId(null);
  }});

  // --- Derived data ---
  const years = useMemo(() => {
    if (!project) return [];
    const arr: number[] = [];
    for (let y = project.yearFrom; y <= project.yearTo; y++) arr.push(y);
    return arr;
  }, [project]);

  const sceneryNames = useMemo(
    () => (project ? (project.sceneryNames as string[]) ?? [] : []),
    [project]
  );

  const defaultYear = project?.defaultYear ?? project?.yearFrom ?? years[0];
  const constantColor = project?.lineColor ?? "20,184,166";
  const currentYear = years[currentYearIndex] ?? defaultYear;

  // --- Node map & calculated values ---
  const nodeMap = useMemo(() => {
    if (!project?.nodes) return new Map<string, NodeWithSceneries>();
    return buildNodeMap(typedNodes(project.nodes));
  }, [project]);

  const calculatedMap = useMemo(() => {
    if (!project || nodeMap.size === 0) return new Map<string, { name: string; years: Record<string, number | null> }[]>();
    const projectData = toProjectData(project);
    const map = new Map<string, { name: string; years: Record<string, number | null> }[]>();
    for (const node of project.nodes) {
      if (node.type === "VARIABLE" && node.formula) {
        const nodeData = nodeMap.get(node.id);
        if (nodeData) {
          const calculated = computeCalculatedValues(nodeData, projectData, nodeMap);
          map.set(node.id, calculated);
        }
      }
    }
    return map;
  }, [project, nodeMap]);

  // --- External dependency counts per subsystem ---
  const externalDependencyCounts = useMemo(() => {
    if (!project?.nodes) return new Map<string, number>();
    const counts = new Map<string, number>();
    const nodeSubsystemMap = new Map<string, string>();
    for (const node of project.nodes) {
      const subId = (node as any).subsystem?.id;
      if (subId) nodeSubsystemMap.set(node.id, subId);
    }
    for (const node of project.nodes) {
      if (node.type !== "VARIABLE") continue;
      const nodeSubId = nodeSubsystemMap.get(node.id);
      if (!nodeSubId) continue;
      if (!Array.isArray(node.formula)) continue;
      const seen = new Set<string>();
      for (const token of node.formula) {
        if (typeof token !== "string" || !isNodeRef(token)) continue;
        const sourceSubId = nodeSubsystemMap.get(token);
        if (sourceSubId && sourceSubId !== nodeSubId && !seen.has(token)) {
          seen.add(token);
          counts.set(nodeSubId, (counts.get(nodeSubId) ?? 0) + 1);
        }
      }
    }
    return counts;
  }, [project]);

  // --- Initialize year index ---
  useEffect(() => {
    if (project) {
      const yrs: number[] = [];
      for (let y = project.yearFrom; y <= project.yearTo; y++) yrs.push(y);
      const position = yrs.indexOf(new Date().getFullYear());
      setCurrentYearIndex(position !== -1 ? position : 0);
    }
  }, [project]);

  // --- Callbacks ---
  const handleHideNode = useCallback((nodeId: string) => {
    if (!project) return;
    setHiddenNodes((prev) => {
      const next = new Set(prev);
      next.add(nodeId);
      const hideChildren = (parentId: string) => {
        for (const n of project.nodes) {
          if (n.parentNodeId === parentId) {
            next.add(n.id);
            hideChildren(n.id);
          }
        }
      };
      hideChildren(nodeId);
      return next;
    });
  }, [project]);

  const handleShowNode = useCallback((nodeId: string) => {
    if (!project) return;
    setHiddenNodes((prev) => {
      const next = new Set(prev);
      next.delete(nodeId);
      for (const n of project.nodes) {
        if (n.parentNodeId === nodeId) {
          next.delete(n.id);
          const showChildren = (parentId: string) => {
            for (const child of project.nodes) {
              if (child.parentNodeId === parentId) {
                next.delete(child.id);
                showChildren(child.id);
              }
            }
          };
          showChildren(n.id);
        }
      }
      return next;
    });
  }, [project]);

  function handleOpenUnite(nodeId: string, _sceneryId: string) {
    setUniteNodeId(nodeId);
    setShowUniteModal(true);
    setShowNodeForm(false);
  }

  function exportCsv() {
    if (!project) return;
    const header = ["LABEL", "NAME", ...years.map(String)];
    const datos: string[][] = [];
    const reversedNodes = [...project.nodes].reverse();

    for (const node of reversedNodes) {
      const aux: string[] = ["L" + node.tier, node.name];
      if (node.type === "VARIABLE") {
        const calculated = calculatedMap.get(node.id);
        const calcScenery = calculated?.[selectedScenery];
        for (const y of years) {
          const val = (calcScenery?.years[String(y)] as number) ?? 0;
          const resultado = parseFloat(String(val).replace(/,/g, ""));
          aux.push(isNaN(resultado) ? "0.00" : resultado.toFixed(2));
        }
      } else {
        const scenery = node.sceneries[selectedScenery];
        if (!scenery) continue;
        const yearsData = (scenery.years as Record<string, number>) ?? {};
        for (const y of years) {
          const val = yearsData[String(y)] ?? 0;
          const resultado = parseFloat(String(val).replace(/,/g, ""));
          aux.push(isNaN(resultado) ? "0.00" : resultado.toFixed(2));
        }
      }
      datos.push(aux);
    }

    let csvString = header.join(";") + "\n";
    for (const row of datos) csvString += row.join(";") + "\n";

    const blob = new Blob([csvString], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = project.name + "-" + (sceneryNames[selectedScenery] ?? "default") + ".csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function downloadProjectById() {
    if (!project) return;
    const blob = new Blob([JSON.stringify(project)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // --- Loading ---
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-300" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3">
        <FolderOpen className="h-10 w-10 text-neutral-300" />
        <p className="text-neutral-400">Project not found</p>
      </div>
    );
  }

  const selectedNode = project.nodes.find((n) => n.id === selectedNodeId);

  return (
    <div className="flex flex-col h-full">
      <BuildToolbar
        projectId={project.id}
        slug={slug}
        projectName={project.name}
        showOntologyPanel={showOntologyPanel}
        onGoBack={() => router.push("/projects")}
        onNewTree={() => {
          setEditVariable(false);
          setParentNodeId(null);
          setShowNodeForm(true);
        }}
        onImport={(data) => importProjectMut.mutate({ id: project.id, data: data as any })}
        onDownload={downloadProjectById}
        onToggleOntologies={() => setShowOntologyPanel(!showOntologyPanel)}
      />

      <div className="flex flex-1 min-h-0">
        <div className="flex-1 flex flex-col min-h-0">
          <BuildCanvas
            projectId={project.id}
            nodes={project.nodes}
            position={(project.position as Record<string, { x: number; y: number }>) ?? null}
            constantColor={constantColor}
            selectedScenery={selectedScenery}
            currentYear={currentYear}
            selectedNodeId={selectedNodeId}
            hiddenNodes={hiddenNodes}
            calculatedMap={calculatedMap}
            activeSubsystemId={activeSubsystemId}
            showOntologyPanel={showOntologyPanel}
            subsystems={subsystems}
            externalDependencyCounts={externalDependencyCounts}
            onSelectSubsystem={setActiveSubsystemId}
            onCreateSubsystem={(name, color, behavior) => createSubsystemMut.mutate({ projectId: project.id, name, color, behavior })}
            onUpdateSubsystem={(id, data) => updateSubsystemMut.mutate({ id, ...data })}
            onDeleteSubsystem={(id) => deleteSubsystemMut.mutate({ id })}
            onSelectNode={setSelectedNodeId}
            onAddChild={(parentId) => {
              setParentNodeId(parentId);
              setEditVariable(false);
              setShowNodeForm(true);
            }}
            onEditNode={(nodeId) => {
              setSelectedNodeId(nodeId);
              setEditVariable(true);
              setShowNodeForm(true);
            }}
            onHideNode={handleHideNode}
            onShowNode={handleShowNode}
            onSavePosition={(positions) => savePositionMut.mutate({ id: project.id, position: positions })}
            onSaveZoom={(zoom) => saveZoomMut.mutate({ id: project.id, zoom })}
            onSaveThumb={(dataUrl) => updateThumbMut.mutate({ id: project.id, thumb: dataUrl })}
          />
        </div>
      </div>

      <VariablesTable
        nodes={project.nodes}
        years={years}
        currentYearIndex={currentYearIndex}
        selectedScenery={selectedScenery}
        sceneryNames={sceneryNames}
        hiddenNodes={hiddenNodes}
        calculatedMap={calculatedMap}
        onYearChange={setCurrentYearIndex}
        onSceneryChange={setSelectedScenery}
        onHideSelected={(ids) => setHiddenTableMut.mutate({ ids })}
        onShowHidden={(ids) => setHiddenTableMut.mutate({ ids })}
        onExportCsv={exportCsv}
      />

      <NodeFormDialog
        open={showNodeForm}
        onOpenChange={setShowNodeForm}
        projectId={project.id}
        parentNodeId={parentNodeId}
        editNode={editVariable ? selectedNode : null}
        project={project}
        selectedScenery={selectedScenery}
        onOpenUnite={handleOpenUnite}
      />

      {showUniteModal && uniteNodeId && (
        <UniteModal
          open={showUniteModal}
          onOpenChange={(open) => {
            setShowUniteModal(open);
            if (!open) {
              setShowNodeForm(true);
              utils.project.getBySlug.invalidate({ slug });
            }
          }}
          nodeId={uniteNodeId}
          projectId={project.id}
          defaultYear={defaultYear}
          onRefresh={() => utils.project.getBySlug.invalidate({ slug })}
        />
      )}
    </div>
  );
}
