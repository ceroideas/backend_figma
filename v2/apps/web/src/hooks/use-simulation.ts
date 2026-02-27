"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc-client";
import { toast } from "sonner";
import { runSimulation, createLogger, typedNodes, toProjectData } from "@ztris/shared";
import { toPng } from "html-to-image";
import { ztris } from "@/lib/ztris-palette";

const log = createLogger("web:simulate");

const COLORS: string[] = [...ztris.simulationColors];

interface UseSimulationParams {
  projectId: string;
}

export { COLORS };

export function useSimulation({ projectId }: UseSimulationParams) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState(1000);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [activeNodeIds, setActiveNodeIds] = useState<Set<string>>(new Set());
  const [isRunning, setIsRunning] = useState(false);
  const [isSelectedAll, setIsSelectedAll] = useState(false);

  const [editMode, setEditMode] = useState(false);
  const [editSimulationId, setEditSimulationId] = useState<string | null>(null);

  const [results, setResults] = useState<{
    percentiles: Record<string, number>;
    samples: number[];
    csvData: Record<string, number>[];
  } | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [chartImage, setChartImage] = useState<string | null>(null);
  const chartContainerRef = useRef<HTMLDivElement>(null);

  const { data: project } = trpc.project.getById.useQuery({ id: projectId });
  const { data: simulations } = trpc.simulation.list.useQuery({ projectId });
  const utils = trpc.useUtils();

  const [autoSelectDone, setAutoSelectDone] = useState(false);

  const createSimulation = trpc.simulation.create.useMutation();
  const updateSimulation = trpc.simulation.update.useMutation({
    onSuccess: () => utils.simulation.list.invalidate({ projectId }),
  });
  const deleteSimulation = trpc.simulation.delete.useMutation({
    onSuccess: () => {
      utils.simulation.list.invalidate({ projectId });
      setDeleteId(null);
      toast.success("Simulation deleted");
    },
  });

  const constantNodes = useMemo(() => {
    if (!project?.nodes) return [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (project as any).nodes.filter((n: any) => n.type === "CONSTANT");
  }, [project]);

  const loadSimulation = useCallback(async (simId: string) => {
    const sim = (simulations as any[] | undefined)?.find((s: any) => s.id === simId);
    if (!sim) return;

    setName(sim.name ?? "");
    setDescription(sim.description ?? "");
    setSteps(sim.steps ?? 1000);
    setSelectedColor(sim.color ?? COLORS[0]);
    setEditSimulationId(sim.id);
    setEditMode(true);
    setChartImage(sim.chartImage ?? null);

    const nodeIds = (sim.nodes as string[]) ?? [];
    setActiveNodeIds(new Set(nodeIds));

    if (sim.operationData) {
      const percentiles: Record<string, number> = {};
      const opData = sim.operationData as number[];
      const pctLabels = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
      pctLabels.forEach((p, i) => {
        percentiles[String(p)] = opData[i] ?? 0;
      });
      setResults({ percentiles, samples: [], csvData: [] });
    }
  }, [simulations]);

  useEffect(() => {
    if (!autoSelectDone && simulations && simulations.length > 0 && editSimulationId === null) {
      loadSimulation(simulations[0].id);
      setAutoSelectDone(true);
    }
  }, [simulations, autoSelectDone, editSimulationId, loadSimulation]);

  const toggleNode = (nodeId: string) => {
    setActiveNodeIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
    setIsSelectedAll(false);
  };

  const selectAll = () => {
    if (isSelectedAll) {
      setActiveNodeIds(new Set());
      setIsSelectedAll(false);
    } else {
      setActiveNodeIds(new Set(constantNodes.map((n: any) => n.id)));
      setIsSelectedAll(true);
    }
  };

  const resetForm = () => {
    if (!confirm("Reset all fields?")) return;
    setName("");
    setDescription("");
    setSteps(1000);
    setSelectedColor(COLORS[0]);
    setActiveNodeIds(new Set());
    setIsSelectedAll(false);
    setEditMode(false);
    setEditSimulationId(null);
    setResults(null);
  };

  const captureChartImage = useCallback(async (): Promise<string | null> => {
    const elem = chartContainerRef.current;
    if (!elem) return null;
    try {
      const dataUrl = await toPng(elem, { quality: 0.7, backgroundColor: "#ffffff" });
      return dataUrl;
    } catch {
      return null;
    }
  }, []);

  const handleSaveOnly = async () => {
    if (!editSimulationId) return;
    try {
      const img = await captureChartImage();
      await updateSimulation.mutateAsync({
        id: editSimulationId,
        name: name || undefined,
        description: description || undefined,
        color: selectedColor,
        nodes: [...activeNodeIds],
        ...(img ? { chartImage: img } : {}),
      });
      if (img) setChartImage(img);
      toast.success("Simulation saved");
    } catch {
      toast.error("Failed to save");
    }
  };

  const handleRun = async () => {
    if (!project) return;
    setIsRunning(true);

    try {
      const projectData = toProjectData(project);
      const sceneryName = projectData.sceneryNames[0] ?? "";
      const year = String(project.defaultYear ?? project.yearFrom);

      const nodesData = typedNodes(project.nodes);

      const simResult = runSimulation(
        {
          projectId,
          steps,
          activeNodeIds: [...activeNodeIds],
          sceneryName,
          year,
        },
        nodesData,
        projectData
      );

      const hasNaN = simResult.samples.some((s) => isNaN(s));
      if (hasNaN) {
        toast.error("Warning: Some simulation results contain NaN values. Check your formulas.");
      }

      setResults({
        percentiles: simResult.percentiles,
        samples: simResult.samples,
        csvData: simResult.csvData as any,
      });

      const img = await new Promise<string | null>((resolve) => {
        setTimeout(async () => {
          resolve(await captureChartImage());
        }, 300);
      });

      if (editSimulationId) {
        await updateSimulation.mutateAsync({
          id: editSimulationId,
          name: name || undefined,
          description: description || undefined,
          color: selectedColor,
          nodes: [...activeNodeIds],
          samples: simResult.samples,
          csvData: simResult.csvData as any,
          operationData: simResult.percentiles,
          sceneryName,
          year,
          ...(img ? { chartImage: img } : {}),
        });
      } else {
        const sim = await createSimulation.mutateAsync({
          projectId,
          name: name || `Simulation ${new Date().toLocaleString()}`,
          description,
          steps,
          nodeIds: [...activeNodeIds],
          color: selectedColor,
          samples: simResult.samples,
          csvData: simResult.csvData as any,
          operationData: simResult.percentiles,
          sceneryName,
          year,
          ...(img ? { simulation: img } : {}),
        });

        setEditSimulationId(sim.id);
        setEditMode(true);
      }

      if (img) setChartImage(img);
      toast.success("Simulation completed");
    } catch (err) {
      toast.error("Simulation failed");
      log.error("Simulation failed", err);
    } finally {
      setIsRunning(false);
    }
  };

  const chartData = useMemo(() => {
    if (!results?.percentiles) return [];
    return Object.entries(results.percentiles).map(([percentile, value]) => ({
      percentile: `${percentile}%`,
      value,
    }));
  }, [results]);

  const handleDeleteSimulation = () => {
    if (deleteId) deleteSimulation.mutate({ id: deleteId });
  };

  return {
    // State
    name,
    setName,
    description,
    setDescription,
    steps,
    setSteps,
    selectedColor,
    setSelectedColor,
    activeNodeIds,
    isRunning,
    isSelectedAll,
    editMode,
    editSimulationId,
    results,
    deleteId,
    setDeleteId,
    chartImage,
    chartContainerRef,
    project,
    simulations,
    constantNodes,
    chartData,
    updateSimulation,
    deleteSimulation,

    // Handlers
    toggleNode,
    selectAll,
    resetForm,
    handleSaveOnly,
    handleRun,
    loadSimulation,
    handleDeleteSimulation,
  };
}
