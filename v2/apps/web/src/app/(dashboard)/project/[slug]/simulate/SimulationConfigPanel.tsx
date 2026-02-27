"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BarChart3, Check, AlertTriangle, ClipboardPaste, Dices } from "lucide-react";
import { NodeSelector, type NodeOption } from "@/components/shared/node-selector";
import type { SamplingMethod, AutoStopConfig } from "@ztris/shared";
import { nearestPositiveDefinite, cholesky } from "@ztris/shared";
import { toast } from "sonner";

interface StrategyProfileSummary {
  id: string;
  name: string;
  color: string | null;
  overrides: unknown[];
}

interface SimulationConfigPanelProps {
  name: string;
  description: string;
  steps: number;
  selectedColor: string;
  colors: string[];
  sceneryNames: string[];
  years: number[];
  selectedSceneryIdx: number;
  selectedYear: string;
  activeNodeIds: Set<string>;
  isSelectedAll: boolean;
  isRunning: boolean;
  editMode: boolean;
  editSimulationId: string | null;
  constantNodes: Array<{ id: string; name: string; distributionShape: unknown }>;
  updateIsPending: boolean;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onStepsChange: (value: number) => void;
  onColorChange: (color: string) => void;
  onSceneryChange: (idx: number) => void;
  onYearChange: (year: string) => void;
  onToggleNode: (nodeId: string) => void;
  onSelectAll: () => void;
  onRun: () => void;
  onSave: () => void;
  // Sampling config
  samplingMethod: SamplingMethod;
  onSamplingMethodChange: (method: SamplingMethod) => void;
  autoStopEnabled: boolean;
  onAutoStopEnabledChange: (enabled: boolean) => void;
  autoStopConfig: AutoStopConfig;
  onAutoStopConfigChange: (config: AutoStopConfig) => void;
  correlationMatrix: number[][] | null;
  onCorrelationMatrixChange: (matrix: number[][] | null) => void;
  // Seed
  seed: string;
  onSeedChange: (seed: string) => void;
  // Strategy
  strategyProfiles: StrategyProfileSummary[];
  selectedStrategyId: string | null;
  onStrategyChange: (id: string | null) => void;
}

const SAMPLING_METHODS: { value: SamplingMethod; label: string; short: string }[] = [
  { value: "mc", label: "Monte Carlo", short: "MC" },
  { value: "lhs", label: "Latin Hypercube", short: "LHS" },
  { value: "lhs-correlated", label: "LHS + Correlation", short: "LHS+C" },
];

export function SimulationConfigPanel({
  name,
  description,
  steps,
  selectedColor,
  colors,
  sceneryNames,
  years,
  selectedSceneryIdx,
  selectedYear,
  activeNodeIds,
  isSelectedAll,
  isRunning,
  editMode,
  editSimulationId,
  constantNodes,
  updateIsPending,
  onNameChange,
  onDescriptionChange,
  onStepsChange,
  onColorChange,
  onSceneryChange,
  onYearChange,
  onToggleNode,
  onSelectAll,
  onRun,
  onSave,
  samplingMethod,
  onSamplingMethodChange,
  autoStopEnabled,
  onAutoStopEnabledChange,
  autoStopConfig,
  onAutoStopConfigChange,
  correlationMatrix,
  onCorrelationMatrixChange,
  seed,
  onSeedChange,
  strategyProfiles,
  selectedStrategyId,
  onStrategyChange,
}: SimulationConfigPanelProps) {
  return (
    <div className="space-y-4">
        <div className="space-y-2">
          <Label>Name</Label>
          <Input value={name} onChange={(e) => onNameChange(e.target.value)} placeholder="Simulation name" />
        </div>
        <div className="space-y-2">
          <Label>Description</Label>
          <textarea
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Optional"
            rows={3}
            className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background text-foreground focus:ring-2 focus:ring-neutral-300 focus:border-neutral-300 transition-colors"
          />
        </div>

        {/* Sampling Method Selector */}
        <div className="space-y-2">
          <Label>Sampling Method</Label>
          <div className="flex rounded-lg border border-neutral-200 overflow-hidden">
            {SAMPLING_METHODS.map((m) => (
              <button
                key={m.value}
                onClick={() => onSamplingMethodChange(m.value)}
                className={`flex-1 px-2 py-1.5 text-xs font-medium transition-colors ${
                  samplingMethod === m.value
                    ? "bg-neutral-900 text-white"
                    : "bg-white text-neutral-600 hover:bg-neutral-50"
                }`}
              >
                {m.short}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-neutral-400">
            {samplingMethod === "mc"
              ? "Standard Monte Carlo random sampling"
              : samplingMethod === "lhs"
              ? "Stratified sampling — better coverage with fewer iterations"
              : "Stratified + correlated inputs via Iman-Conover"}
          </p>
        </div>

        <div className="space-y-2">
          <Label>
            {autoStopEnabled && samplingMethod === "mc"
              ? "Max iterations"
              : "Steps (iterations)"}
          </Label>
          <Input
            type="number"
            value={steps}
            onChange={(e) => onStepsChange(parseInt(e.target.value) || 1000)}
            min={100}
            max={autoStopEnabled ? 1000000 : 100000}
          />
        </div>

        {/* Auto-Stop Toggle (MC only) */}
        {samplingMethod === "mc" && (
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoStopEnabled}
                onChange={(e) => onAutoStopEnabledChange(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm font-medium">Auto-precision</span>
            </label>
            {autoStopEnabled && (
              <div className="pl-6 space-y-2 border-l-2 border-neutral-100">
                <div className="space-y-1">
                  <Label className="text-xs">Precision target</Label>
                  <div className="flex gap-2">
                    {[0.01, 0.02, 0.05].map((target) => (
                      <button
                        key={target}
                        onClick={() =>
                          onAutoStopConfigChange({ ...autoStopConfig, cvTarget: target })
                        }
                        className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                          autoStopConfig.cvTarget === target
                            ? "bg-neutral-900 text-white"
                            : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                        }`}
                      >
                        {(target * 100).toFixed(0)}%
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Batch size</Label>
                  <Input
                    type="number"
                    value={autoStopConfig.batchSize}
                    onChange={(e) =>
                      onAutoStopConfigChange({
                        ...autoStopConfig,
                        batchSize: Math.max(50, Math.min(10000, parseInt(e.target.value) || 500)),
                      })
                    }
                    min={50}
                    max={10000}
                    className="h-7 text-xs"
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoStopConfig.checkVaR}
                    onChange={(e) =>
                      onAutoStopConfigChange({ ...autoStopConfig, checkVaR: e.target.checked })
                    }
                    className="rounded"
                  />
                  <span className="text-xs">Also check VaR(5%) convergence</span>
                </label>
              </div>
            )}
          </div>
        )}

        {/* Correlation Matrix Editor (lhs-correlated only) */}
        {samplingMethod === "lhs-correlated" && (
          <CorrelationMatrixEditor
            activeNodeIds={activeNodeIds}
            constantNodes={constantNodes}
            correlationMatrix={correlationMatrix}
            onCorrelationMatrixChange={onCorrelationMatrixChange}
          />
        )}

        {/* Seed */}
        <div className="space-y-2">
          <Label className="flex items-center gap-1.5">
            <Dices className="h-3.5 w-3.5" />
            Seed
          </Label>
          <div className="flex gap-2">
            <Input
              value={seed}
              onChange={(e) => onSeedChange(e.target.value)}
              placeholder="Auto (random)"
              className="h-8 text-xs font-mono"
            />
            {seed && (
              <button
                type="button"
                onClick={() => onSeedChange("")}
                className="px-2 text-xs text-neutral-400 hover:text-neutral-600"
              >
                Clear
              </button>
            )}
          </div>
          <p className="text-[10px] text-neutral-400">
            Set a seed to reproduce identical results. Leave empty for random.
          </p>
        </div>

        {sceneryNames.length > 0 && (
          <div className="space-y-2">
            <Label>Scenario</Label>
            <select
              value={selectedSceneryIdx}
              onChange={(e) => onSceneryChange(Number(e.target.value))}
              className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background text-foreground focus:ring-2 focus:ring-neutral-300 focus:border-neutral-300 transition-colors"
            >
              {sceneryNames.map((sn, idx) => (
                <option key={idx} value={idx}>{sn}</option>
              ))}
            </select>
          </div>
        )}
        {years.length > 0 && (
          <div className="space-y-2">
            <Label>Year</Label>
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(e.target.value)}
              className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background text-foreground focus:ring-2 focus:ring-neutral-300 focus:border-neutral-300 transition-colors"
            >
              {years.map((y) => (
                <option key={y} value={String(y)}>{y}</option>
              ))}
            </select>
          </div>
        )}
        {/* Strategy Profile Selector */}
        {strategyProfiles.length > 0 && (
          <div className="space-y-2">
            <Label>Strategy Profile</Label>
            <select
              value={selectedStrategyId ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                onStrategyChange(val || null);
              }}
              className="w-full border border-border rounded-md px-3 py-2 text-sm bg-background text-foreground focus:ring-2 focus:ring-neutral-300 focus:border-neutral-300 transition-colors"
            >
              <option value="">No strategy</option>
              {strategyProfiles.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.name} ({sp.overrides.length} overrides)
                </option>
              ))}
            </select>
            {selectedStrategyId && (() => {
              const sp = strategyProfiles.find((p) => p.id === selectedStrategyId);
              return sp ? (
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <div
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: sp.color || "#14b8a6" }}
                  />
                  <span>
                    Strategy: <span className="font-medium text-neutral-700">{sp.name}</span>
                    {" "}&middot; {sp.overrides.length} override{sp.overrides.length !== 1 ? "s" : ""}
                  </span>
                </div>
              ) : null;
            })()}
          </div>
        )}

        <div className="space-y-2">
          <Label>Color</Label>
          <div className="flex gap-2">
            {colors.map((color) => {
              const disabled = editMode && !editSimulationId;
              return (
                <button
                  key={color}
                  className={`w-6 h-6 rounded-full border-2 ${
                    selectedColor === color ? "border-neutral-900" : "border-transparent"
                  } ${disabled ? "opacity-50 pointer-events-none" : ""}`}
                  style={{ backgroundColor: color }}
                  onClick={() => !disabled && onColorChange(color)}
                />
              );
            })}
          </div>
        </div>

        {constantNodes.length === 0 && (
          <div className="text-center py-6 text-neutral-500 rounded-lg">
            <BarChart3 className="h-8 w-8 mx-auto mb-2 text-neutral-400" />
            <p className="text-sm">
              No constant nodes with distributions found. Add constant nodes in the Build page to run simulations.
            </p>
          </div>
        )}

        <div className="pt-4">
          <NodeSelector
            nodes={constantNodes.map((n) => ({
              id: n.id,
              name: n.name,
              type: "CONSTANT" as const,
              distributionShape: n.distributionShape as string | null,
            }))}
            value={[...activeNodeIds]}
            onChange={(ids) => {
              // Reconcile with existing toggle/selectAll callbacks
              const newSet = new Set(ids);
              // Remove nodes no longer selected
              for (const id of activeNodeIds) {
                if (!newSet.has(id)) onToggleNode(id);
              }
              // Add newly selected nodes
              for (const id of newSet) {
                if (!activeNodeIds.has(id)) onToggleNode(id);
              }
            }}
            mode="multi"
            showSelectAll
            showDistribution
            placeholder="Search variables..."
            label="Active Variables"
          />
        </div>

    </div>
  );
}

// ── Correlation Matrix Editor ──────────────────────────────────────────

function CorrelationMatrixEditor({
  activeNodeIds,
  constantNodes,
  correlationMatrix,
  onCorrelationMatrixChange,
}: {
  activeNodeIds: Set<string>;
  constantNodes: Array<{ id: string; name: string; distributionShape: unknown }>;
  correlationMatrix: number[][] | null;
  onCorrelationMatrixChange: (matrix: number[][] | null) => void;
}) {
  const [validationStatus, setValidationStatus] = useState<"valid" | "invalid" | null>(null);
  const [pasteLoading, setPasteLoading] = useState(false);

  const activeNodes = constantNodes.filter((n) => activeNodeIds.has(n.id));
  const k = activeNodes.length;

  // Initialize matrix if needed
  const matrix = correlationMatrix && correlationMatrix.length === k
    ? correlationMatrix
    : createIdentityMatrix(k);

  const handleCellChange = useCallback(
    (i: number, j: number, value: string) => {
      const num = parseFloat(value);
      if (isNaN(num)) return;
      const clamped = Math.max(-1, Math.min(1, num));

      const newMatrix = matrix.map((row) => [...row]);
      newMatrix[i][j] = clamped;
      newMatrix[j][i] = clamped; // Mirror
      onCorrelationMatrixChange(newMatrix);
      setValidationStatus(null);
    },
    [matrix, onCorrelationMatrixChange]
  );

  const handleValidate = useCallback(() => {
    try {
      cholesky(matrix);
      setValidationStatus("valid");
    } catch {
      setValidationStatus("invalid");
    }
  }, [matrix]);

  const handleAutoFix = useCallback(() => {
    const fixed = nearestPositiveDefinite(matrix);
    onCorrelationMatrixChange(fixed);
    setValidationStatus("valid");
  }, [matrix, onCorrelationMatrixChange]);

  const handlePasteFromObserved = useCallback(async () => {
    setPasteLoading(true);
    try {
      const text = await navigator.clipboard.readText();
      const parsed = JSON.parse(text);

      if (
        !parsed ||
        !Array.isArray(parsed.nodeIds) ||
        !Array.isArray(parsed.matrix) ||
        parsed.matrix.length !== parsed.nodeIds.length
      ) {
        toast.error("Invalid clipboard data: expected { nodeIds, matrix }");
        return;
      }

      const pastedNames: string[] = parsed.nodeIds;
      const pastedMatrix: number[][] = parsed.matrix;

      // Map pasted matrix onto active node order
      const activeNodeNames = activeNodes.map((n) => n.name);
      const newMatrix = createIdentityMatrix(k);

      for (let i = 0; i < k; i++) {
        const pi = pastedNames.indexOf(activeNodeNames[i]);
        if (pi === -1) continue;
        for (let j = 0; j < k; j++) {
          if (i === j) continue;
          const pj = pastedNames.indexOf(activeNodeNames[j]);
          if (pj === -1) continue;
          newMatrix[i][j] = pastedMatrix[pi]?.[pj] ?? 0;
        }
      }

      onCorrelationMatrixChange(newMatrix);
      setValidationStatus(null);
      toast.success("Loaded correlation matrix from clipboard");
    } catch (err) {
      toast.error("Failed to paste: " + (err instanceof Error ? err.message : "check clipboard"));
    } finally {
      setPasteLoading(false);
    }
  }, [activeNodes, k, onCorrelationMatrixChange]);

  if (k < 2) {
    return (
      <div className="text-xs text-neutral-400 py-2">
        Select at least 2 active variables to configure correlations.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label className="text-xs">Rank Correlation Matrix</Label>
      <div className="overflow-x-auto">
        <table className="text-xs border-collapse">
          <thead>
            <tr>
              <th className="p-1" />
              {activeNodes.map((n, i) => (
                <th key={n.id} className="p-1 text-neutral-500 font-medium max-w-[60px] truncate" title={n.name}>
                  {n.name.slice(0, 6)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activeNodes.map((rowNode, i) => (
              <tr key={rowNode.id}>
                <td className="p-1 text-neutral-500 font-medium max-w-[60px] truncate" title={rowNode.name}>
                  {rowNode.name.slice(0, 6)}
                </td>
                {activeNodes.map((colNode, j) => (
                  <td key={colNode.id} className="p-0.5">
                    {i === j ? (
                      <div className="w-14 h-7 flex items-center justify-center bg-neutral-100 rounded text-neutral-400 text-xs">
                        1.00
                      </div>
                    ) : j > i ? (
                      <input
                        type="number"
                        step="0.1"
                        min="-1"
                        max="1"
                        value={matrix[i]?.[j]?.toFixed(2) ?? "0.00"}
                        onChange={(e) => handleCellChange(i, j, e.target.value)}
                        className="w-14 h-7 text-center text-xs border border-neutral-200 rounded focus:ring-1 focus:ring-neutral-300 bg-white"
                      />
                    ) : (
                      <div className="w-14 h-7 flex items-center justify-center bg-neutral-50 rounded text-neutral-400 text-xs">
                        {matrix[i]?.[j]?.toFixed(2) ?? "0.00"}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={handleValidate}
          className="text-xs px-2.5 py-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors"
        >
          Validate
        </button>
        <button
          onClick={handlePasteFromObserved}
          disabled={pasteLoading}
          className="flex items-center gap-1 text-xs px-2.5 py-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors disabled:opacity-50"
        >
          <ClipboardPaste className="h-3 w-3" />
          {pasteLoading ? "Pasting..." : "Paste from observed"}
        </button>
        {validationStatus === "valid" && (
          <span className="flex items-center gap-1 text-xs text-green-600">
            <Check className="h-3 w-3" /> Positive definite
          </span>
        )}
        {validationStatus === "invalid" && (
          <span className="flex items-center gap-1 text-xs text-amber-600">
            <AlertTriangle className="h-3 w-3" /> Not positive definite
            <button
              onClick={handleAutoFix}
              className="ml-1 underline hover:text-amber-700"
            >
              Auto-fix
            </button>
          </span>
        )}
      </div>
    </div>
  );
}

function createIdentityMatrix(n: number): number[][] {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
}
