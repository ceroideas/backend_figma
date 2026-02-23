"use client";

import { use, useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { trpc } from "@/lib/trpc-client";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { runSimulation, createLogger, typedNodes, toProjectData } from "@ztris/shared";

const log = createLogger("web:simulate");
import { Trash2, Pencil, X, Download, RotateCcw } from "lucide-react";
import { toPng } from "html-to-image";

const COLORS = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4"];

function exportToCsv(csvData: Record<string, number>[], simulationName?: string) {
  if (!csvData?.length) return;
  const headers = Object.keys(csvData[0]);
  const rows = csvData.map((row) =>
    headers.map((h) => parseFloat(String(row[h] ?? 0)).toFixed(2)).join(";")
  );
  const csv = ["Valores;" + headers.join(";"), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const datePart = new Date().toISOString().slice(0, 10);
  a.download = `${simulationName || "simulation"}-${datePart}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function SimulatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = parseInt(id);

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState(1000);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [activeNodeIds, setActiveNodeIds] = useState<Set<number>>(new Set());
  const [isRunning, setIsRunning] = useState(false);
  const [isSelectedAll, setIsSelectedAll] = useState(false);

  // Edit mode
  const [editMode, setEditMode] = useState(false);
  const [editSimulationId, setEditSimulationId] = useState<number | null>(null);

  // Results
  const [results, setResults] = useState<{
    percentiles: Record<string, number>;
    samples: number[];
    csvData: Record<string, number>[];
  } | null>(null);

  // Delete confirm dialog
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Chart image capture
  const [chartImage, setChartImage] = useState<string | null>(null);
  const chartContainerRef = useRef<HTMLDivElement>(null);

  const { data: project } = trpc.project.getById.useQuery({ id: projectId });
  const { data: simulations } = trpc.simulation.list.useQuery({ projectId });
  const utils = trpc.useUtils();

  const [autoSelectDone, setAutoSelectDone] = useState(false);
  useEffect(() => {
    if (!autoSelectDone && simulations && simulations.length > 0 && editSimulationId === null) {
      loadSimulation(simulations[0].id);
      setAutoSelectDone(true);
    }
  }, [simulations, autoSelectDone, editSimulationId]);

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
    return project.nodes.filter((n) => n.type === "CONSTANT" && n.distributionShape);
  }, [project]);

  const toggleNode = (nodeId: number) => {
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
      setActiveNodeIds(new Set(constantNodes.map((n) => n.id)));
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

  const loadSimulation = async (simId: number) => {
    const sim = simulations?.find((s) => s.id === simId);
    if (!sim) return;

    setName(sim.name ?? "");
    setDescription(sim.description ?? "");
    setSteps(sim.steps ?? 1000);
    setSelectedColor(sim.color ?? COLORS[0]);
    setEditSimulationId(sim.id);
    setEditMode(true);
    setChartImage(sim.chartImage ?? null);

    // Restore node selection
    const nodeIds = (sim.nodes as number[]) ?? [];
    setActiveNodeIds(new Set(nodeIds));

    // Restore results from operationData
    if (sim.operationData) {
      const percentiles: Record<string, number> = {};
      const opData = sim.operationData as number[];
      const pctLabels = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
      pctLabels.forEach((p, i) => {
        percentiles[String(p)] = opData[i] ?? 0;
      });
      setResults({ percentiles, samples: [], csvData: [] });
    }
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

      // Check for NaN values
      const hasNaN = simResult.samples.some((s) => isNaN(s));
      if (hasNaN) {
        toast.error("Warning: Some simulation results contain NaN values. Check your formulas.");
      }

      setResults({
        percentiles: simResult.percentiles,
        samples: simResult.samples,
        csvData: simResult.csvData as any,
      });

      // Use setTimeout to allow React to paint the chart first
      const img = await new Promise<string | null>((resolve) => {
        setTimeout(async () => {
          resolve(await captureChartImage());
        }, 300);
      });

      if (editSimulationId) {
        // Update existing
        await updateSimulation.mutateAsync({
          id: editSimulationId,
          name: name || undefined,
          description: description || undefined,
          color: selectedColor,
          nodes: [...activeNodeIds],
          samples: simResult.samples,
          csvData: simResult.csvData as any,
          operationData: simResult.percentiles,
          ...(img ? { chartImage: img } : {}),
        });
      } else {
        // Create new
        const sim = await createSimulation.mutateAsync({
          projectId,
          name: name || `Simulation ${new Date().toLocaleString()}`,
          description,
          steps,
          nodeIds: [...activeNodeIds],
          color: selectedColor,
          samples: simResult.samples,
          csvData: simResult.csvData as any,
          ...(img ? { simulation: img } : {}),
        });

        setEditSimulationId(sim.id);
        setEditMode(true);

        await updateSimulation.mutateAsync({
          id: sim.id,
          operationData: simResult.percentiles,
        });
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

  if (!project) {
    return <div className="flex items-center justify-center h-screen text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="flex flex-col h-screen">
      <Header title={`Simulate - ${project.name}`} showBack>
        {results?.csvData && results.csvData.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => exportToCsv(results.csvData, name)}>
            <Download className="h-4 w-4 mr-1" />
            CSV
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={resetForm}>
          <RotateCcw className="h-4 w-4 mr-1" />
          Reset
        </Button>
      </Header>

      <div className="flex-1 overflow-auto p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Configuration panel */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {editMode ? "Edit Simulation" : "Configuration"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Simulation name" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional"
                  rows={3}
                  className="w-full border rounded-md px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label>Steps (iterations)</Label>
                <Input
                  type="number"
                  value={steps}
                  onChange={(e) => setSteps(parseInt(e.target.value) || 1000)}
                  min={100}
                  max={100000}
                />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex gap-2">
                  {COLORS.map((color) => {
                    const disabled = editMode && !editSimulationId;
                    return (
                      <button
                        key={color}
                        className={`w-6 h-6 rounded-full border-2 ${
                          selectedColor === color ? "border-foreground" : "border-transparent"
                        } ${disabled ? "opacity-50 pointer-events-none" : ""}`}
                        style={{ backgroundColor: color }}
                        onClick={() => !disabled && setSelectedColor(color)}
                      />
                    );
                  })}
                </div>
              </div>

              {constantNodes.length === 0 && (
                <div className="text-center py-6 text-muted-foreground">
                  <div className="text-3xl mb-2">📊</div>
                  <p className="text-sm">
                    No constant nodes with distributions found. Add constant nodes in the Build page to run simulations.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Active Variables</Label>
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSelectedAll}
                      onChange={selectAll}
                      className="rounded"
                    />
                    Select All
                  </label>
                </div>
                <div className="space-y-1 max-h-48 overflow-auto">
                  {constantNodes.map((node) => (
                    <label
                      key={node.id}
                      className="flex items-center gap-2 text-sm cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={activeNodeIds.has(node.id)}
                        onChange={() => toggleNode(node.id)}
                        className="rounded"
                      />
                      {node.name}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleRun}
                  disabled={isRunning || activeNodeIds.size === 0}
                  className="flex-1"
                >
                  {isRunning ? "Running..." : "Run Simulation"}
                </Button>
                {editMode && (
                  <Button
                    variant="outline"
                    onClick={handleSaveOnly}
                    disabled={updateSimulation.isPending}
                  >
                    Save
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Results chart */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Percentile Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {chartData.length > 0 ? (
                  <div ref={chartContainerRef} className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="percentile" />
                        <YAxis
                          tickFormatter={(v: number) =>
                            "€" + v.toLocaleString("de-DE", { maximumFractionDigits: 0 })
                          }
                        />
                        <Tooltip
                          formatter={(value: number) =>
                            "€" + value.toLocaleString("de-DE", { minimumFractionDigits: 2 })
                          }
                        />
                        <Bar dataKey="value" fill={selectedColor} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                    Configure and run a simulation to see results
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Percentile table (Phase 2.4) */}
            {results?.percentiles && Object.keys(results.percentiles).length > 0 && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Percentile Values</CardTitle>
                </CardHeader>
                <CardContent>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        {Object.keys(results.percentiles).map((pct) => (
                          <th key={pct} className="py-2 px-2 text-center text-xs font-medium text-muted-foreground">
                            {pct}%
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        {Object.values(results.percentiles).map((val, i) => (
                          <td key={i} className="py-2 px-2 text-center tabular-nums text-xs">
                            €{val.toLocaleString("de-DE", { minimumFractionDigits: 2 })}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            )}

            {/* Past simulations grid */}
            {simulations && simulations.length > 0 && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Past Simulations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {simulations.map((sim) => {
                      const isActive = editSimulationId === sim.id;
                      return (
                        <div
                          key={sim.id}
                          className={`flex flex-col p-3 rounded-lg border text-sm hover:bg-accent/50 cursor-pointer transition-colors ${
                            isActive ? "ring-2 ring-primary" : ""
                          }`}
                          onClick={() => loadSimulation(sim.id)}
                        >
                          {sim.chartImage ? (
                            <img
                              src={sim.chartImage}
                              alt={sim.name ?? "Simulation chart"}
                              className="h-20 w-full object-cover rounded mb-2"
                            />
                          ) : (
                            <div
                              className="h-20 w-full rounded mb-2 opacity-20"
                              style={{ backgroundColor: sim.color ?? "#3b82f6" }}
                            />
                          )}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: sim.color ?? "#3b82f6" }}
                              />
                              <div className="min-w-0">
                                <div className="font-medium truncate">
                                  {sim.name ?? `Simulation #${sim.id}`}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {sim.steps} steps
                                  {sim.executionTime ? ` · ${sim.executionTime.toFixed(1)}s` : ""}
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  loadSimulation(sim.id);
                                }}
                              >
                                {isActive && editMode ? (
                                  <X className="h-3 w-3" />
                                ) : (
                                  <Pencil className="h-3 w-3" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteId(sim.id);
                                }}
                              >
                                <Trash2 className="h-3 w-3 text-destructive" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={deleteId !== null} onOpenChange={(open) => { if (!open) setDeleteId(null); }}>
        <DialogContent onClose={() => setDeleteId(null)}>
          <DialogHeader>
            <DialogTitle>Delete Simulation</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this simulation? This cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => deleteId && deleteSimulation.mutate({ id: deleteId })}
              disabled={deleteSimulation.isPending}
            >
              {deleteSimulation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
