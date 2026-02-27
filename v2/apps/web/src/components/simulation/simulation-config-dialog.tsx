"use client";

import { useState, useMemo, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc-client";
import { runSimulation, runSimulationAdvanced, createLogger, typedNodes, toProjectData } from "@ztris/shared";
import type { SamplingMethod, AutoStopConfig, ConvergenceState, SamplingConfig } from "@ztris/shared";
import { SimulationConfigPanel } from "@/app/(dashboard)/project/[slug]/simulate/SimulationConfigPanel";
import { ztris } from "@/lib/ztris-palette";

const log = createLogger("web:sim-dialog");
const COLORS: string[] = [...ztris.simulationColors];

interface StrategyProfileSummary {
  id: string;
  name: string;
  color: string | null;
  overrides: unknown[];
}

interface SimulationConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  project: any;
  strategyProfiles: StrategyProfileSummary[];
  initialStrategyId?: string | null;
  onSimulationCreated: (simId: string) => void;
}

export function SimulationConfigDialog({
  open,
  onOpenChange,
  projectId,
  project,
  strategyProfiles,
  initialStrategyId = null,
  onSimulationCreated,
}: SimulationConfigDialogProps) {
  // Form state — all local to the dialog
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState(1000);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [activeNodeIds, setActiveNodeIds] = useState<Set<string>>(new Set());
  const [isSelectedAll, setIsSelectedAll] = useState(false);
  const [selectedSceneryIdx, setSelectedSceneryIdx] = useState(0);
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedStrategyId, setSelectedStrategyId] = useState<string | null>(initialStrategyId);

  // Sampling config
  const [samplingMethod, setSamplingMethod] = useState<SamplingMethod>("mc");
  const [autoStopEnabled, setAutoStopEnabled] = useState(false);
  const [autoStopConfig, setAutoStopConfig] = useState<AutoStopConfig>({
    enabled: false,
    cvTarget: 0.01,
    checkVaR: false,
    varCvTarget: 0.05,
    batchSize: 500,
    maxIterations: 100000,
    minIterations: 1000,
  });
  const [correlationMatrix, setCorrelationMatrix] = useState<number[][] | null>(null);
  const [seed, setSeed] = useState("");
  const [convergenceState, setConvergenceState] = useState<ConvergenceState | null>(null);

  // Running state
  const [isRunning, setIsRunning] = useState(false);

  const utils = trpc.useUtils();
  const createSimulation = trpc.simulation.create.useMutation();
  const updateSimulation = trpc.simulation.update.useMutation();

  const { data: selectedStrategy } = trpc.strategy.getById.useQuery(
    { id: selectedStrategyId! },
    { enabled: selectedStrategyId !== null }
  );

  const sceneryNames = useMemo(() => {
    if (!project?.sceneryNames) return [];
    return (project.sceneryNames as string[]) ?? [];
  }, [project]);

  const years = useMemo(() => {
    if (!project) return [];
    const arr: number[] = [];
    for (let y = project.yearFrom; y <= project.yearTo; y++) arr.push(y);
    return arr;
  }, [project]);

  const constantNodes = useMemo(() => {
    if (!project?.nodes) return [];
    return project.nodes.filter((n: any) => n.type === "CONSTANT");
  }, [project]);

  // Initialize year from project when dialog opens
  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open && project && !selectedYear) {
        setSelectedYear(String(project.defaultYear ?? project.yearFrom));
      }
      if (!open) {
        // Reset form when closing
        setName("");
        setDescription("");
        setSteps(1000);
        setSelectedColor(COLORS[0]);
        setActiveNodeIds(new Set());
        setIsSelectedAll(false);
        setSelectedSceneryIdx(0);
        setSelectedYear("");
        setSelectedStrategyId(initialStrategyId);
        setSamplingMethod("mc");
        setAutoStopEnabled(false);
        setCorrelationMatrix(null);
        setSeed("");
        setConvergenceState(null);
      }
      onOpenChange(open);
    },
    [project, selectedYear, onOpenChange, initialStrategyId]
  );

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

  const handleRun = async () => {
    if (!project) return;
    setIsRunning(true);
    setConvergenceState(null);

    try {
      const projectData = toProjectData(project);
      const sceneryName = sceneryNames[selectedSceneryIdx] ?? projectData.sceneryNames[0] ?? "";
      const year = selectedYear || String(project.defaultYear ?? project.yearFrom);
      const nodesData = typedNodes(project.nodes);

      // Build sampling config
      const sampling: SamplingConfig | undefined =
        samplingMethod !== "mc"
          ? {
              method: samplingMethod,
              ...(samplingMethod === "lhs-correlated" && correlationMatrix
                ? {
                    correlationMatrix,
                    correlationNodeIds: constantNodes
                      .filter((n: any) => activeNodeIds.has(n.id))
                      .map((n: any) => n.id),
                  }
                : {}),
            }
          : undefined;

      const autoStop: AutoStopConfig | undefined =
        autoStopEnabled && samplingMethod === "mc"
          ? { ...autoStopConfig, enabled: true, maxIterations: steps }
          : undefined;

      // Model snapshot
      const modelSnapshot = {
        project: {
          yearFrom: project.yearFrom,
          yearTo: project.yearTo,
          defaultYear: project.defaultYear,
          sceneryNames: project.sceneryNames,
          defaultGrowthPercentage: project.defaultGrowthPercentage,
        },
        nodes: nodesData.map((n) => ({
          id: n.id,
          name: n.name,
          type: n.type,
          tier: n.tier,
          parentNodeId: n.parentNodeId,
          unit: n.unit,
          formula: n.formula,
          distributionShape: n.distributionShape,
          sceneries: n.sceneries.map((s) => ({
            id: s.id,
            name: s.name,
            years: s.years,
          })),
        })),
        ...(sampling ? { sampling } : {}),
        ...(autoStop ? { autoStop } : {}),
        ...(seed ? { seed } : {}),
      };

      // Strategy overrides
      const strategyOverrides = selectedStrategy?.overrides?.map((o: any) => ({
        nodeId: o.nodeId,
        changeType: o.changeType as "absolute" | "percentage" | "override",
        changeValue: o.changeValue,
        years: o.years ?? null,
      })) ?? undefined;

      const useAdvanced = sampling || autoStop;

      const simResult = useAdvanced
        ? runSimulationAdvanced(
            {
              projectId,
              steps,
              activeNodeIds: [...activeNodeIds],
              sceneryName,
              year,
              ...(sampling ? { sampling } : {}),
              ...(autoStop ? { autoStop } : {}),
              ...(strategyOverrides?.length ? { strategyOverrides } : {}),
              ...(seed ? { seed } : {}),
            },
            nodesData,
            projectData,
            (_current, _total, convergence) => {
              if (convergence) setConvergenceState(convergence);
            }
          )
        : runSimulation(
            {
              projectId,
              steps,
              activeNodeIds: [...activeNodeIds],
              sceneryName,
              year,
              ...(strategyOverrides?.length ? { strategyOverrides } : {}),
              ...(seed ? { seed } : {}),
            },
            nodesData,
            projectData
          );

      if (simResult.convergence) setConvergenceState(simResult.convergence);

      const hasNaN = simResult.samples.some((s) => isNaN(s));
      if (hasNaN) {
        toast.error("Warning: Some simulation results contain NaN values. Check your formulas.");
      }

      // Create simulation
      const sim = await createSimulation.mutateAsync({
        projectId,
        name: name || `Simulation ${new Date().toLocaleString()}`,
        description,
        steps: simResult.convergence?.currentN ?? steps,
        nodeIds: [...activeNodeIds],
        color: selectedColor,
        samples: simResult.samples,
        csvData: simResult.csvData,
        sceneryName,
        year,
        modelSnapshot,
        ...(sampling ? { sampling } : {}),
        ...(autoStop ? { autoStop } : {}),
        ...(selectedStrategyId ? { strategyProfileId: selectedStrategyId } : {}),
        ...(strategyOverrides?.length ? { strategyOverrides } : {}),
        ...(simResult.seed ? { seed: simResult.seed } : {}),
      });

      // Save percentiles
      await updateSimulation.mutateAsync({
        id: sim.id,
        operationData: simResult.percentiles,
      });

      await utils.simulation.list.invalidate({ projectId });

      const methodLabel =
        simResult.samplingMethod === "lhs" ? " (LHS)" :
        simResult.samplingMethod === "lhs-correlated" ? " (LHS+Corr)" :
        simResult.convergence ? ` (auto-stopped at ${simResult.convergence.currentN})` : "";
      toast.success(`Simulation completed${methodLabel}`);

      onSimulationCreated(sim.id);
    } catch (err) {
      toast.error("Simulation failed");
      log.error("Simulation failed", err);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Live preview header */}
        <div
          className="h-2 -mx-6 -mt-6 mb-4 rounded-t-lg"
          style={{
            background: `linear-gradient(90deg, ${selectedColor}, ${selectedColor}88)`,
          }}
        />

        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: selectedColor }}
            />
            {name || "New Simulation"}
          </DialogTitle>
        </DialogHeader>

        <SimulationConfigPanel
          name={name}
          description={description}
          steps={steps}
          selectedColor={selectedColor}
          colors={COLORS}
          sceneryNames={sceneryNames}
          years={years}
          selectedSceneryIdx={selectedSceneryIdx}
          selectedYear={selectedYear}
          activeNodeIds={activeNodeIds}
          isSelectedAll={isSelectedAll}
          isRunning={isRunning}
          editMode={false}
          editSimulationId={null}
          constantNodes={constantNodes}
          updateIsPending={false}
          onNameChange={setName}
          onDescriptionChange={setDescription}
          onStepsChange={setSteps}
          onColorChange={setSelectedColor}
          onSceneryChange={setSelectedSceneryIdx}
          onYearChange={setSelectedYear}
          onToggleNode={toggleNode}
          onSelectAll={selectAll}
          onRun={handleRun}
          onSave={() => {}}
          samplingMethod={samplingMethod}
          onSamplingMethodChange={setSamplingMethod}
          autoStopEnabled={autoStopEnabled}
          onAutoStopEnabledChange={setAutoStopEnabled}
          autoStopConfig={autoStopConfig}
          onAutoStopConfigChange={setAutoStopConfig}
          correlationMatrix={correlationMatrix}
          onCorrelationMatrixChange={setCorrelationMatrix}
          seed={seed}
          onSeedChange={setSeed}
          strategyProfiles={strategyProfiles}
          selectedStrategyId={selectedStrategyId}
          onStrategyChange={setSelectedStrategyId}
        />

        {/* Convergence progress */}
        {isRunning && convergenceState && autoStopEnabled && (
          <div className="rounded-xl border border-neutral-200/60 bg-neutral-50 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Convergence</span>
              <span className="text-xs tabular-nums text-neutral-400">
                {convergenceState.currentN.toLocaleString("de-DE")} iterations
              </span>
            </div>
            <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-teal-500 rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, (autoStopConfig.cvTarget / Math.max(convergenceState.meanCV, autoStopConfig.cvTarget)) * 100)}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-xs tabular-nums">
              <span className="text-neutral-500">
                Precision: {(convergenceState.meanCV * 100).toFixed(1)}% → target {(autoStopConfig.cvTarget * 100).toFixed(0)}%
              </span>
              {convergenceState.estimatedN && (
                <span className="text-neutral-400">
                  ~{convergenceState.estimatedN.toLocaleString("de-DE")} est.
                </span>
              )}
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isRunning}
          >
            Cancel
          </Button>
          <Button
            onClick={handleRun}
            disabled={isRunning || activeNodeIds.size === 0}
          >
            {isRunning ? (
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                Running...
              </span>
            ) : (
              "Run Simulation"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
