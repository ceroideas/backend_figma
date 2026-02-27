"use client";

import { useState, useEffect, useMemo } from "react";
import { trpc } from "@/lib/trpc-client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  type DistributionShape,
  defaultDistShape,
  DISTRIBUTION_NAMES,
  getDistributionChartData,
  DistParam,
  DistributionChartPreview,
  DistributionParams,
} from "@/components/shared/distribution-chart";
import { evaluateExpression, OPERATORS, OPERATOR_LABELS, type CalcItem as SharedCalcItem } from "@ztris/shared";
import { NodeFormFields } from "./node-form-fields";
import { FormulaBuilder } from "./formula-builder";
import { AllYearsModal } from "./all-years-modal";
import { DistributionGuideModal } from "./distribution-guide-modal";
import { HelpCircle, ChevronDown, ChevronRight } from "lucide-react";

/**
 *
 * Key features:
 * 1. Constant/Variable toggle
 * 2. Name and description editing
 * 3. Formula builder (for VARIABLE nodes): add variables, operators, custom values
 * 4. Value editor (for CONSTANT nodes): default year value
 * 5. Distribution shape config with Chart.js preview (all 11 distributions)
 * 6. Delete node with confirmation
 * 7. Save: create (sendData) or update (editData)
 * 8. "Ver todos los años" link to open unite-modal
 *
 * Chart generation functions (11 distributions) are now in shared/distribution-chart.tsx.
 */

interface CalcItem {
  name: string;
  operator: boolean;
  id?: string;
  img?: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  parentNodeId: string | null;
  editNode: {
    id: string;
    name: string;
    description: string | null;
    type: string;
    unit: string | null;
    displayFormat: string | null;
    tier: number;
    formula: unknown;
    newFormula: unknown;
    distributionShape: unknown;
    sceneries: Array<{
      id: string;
      name: string;
      years: unknown;
      dynamicYears: unknown;
    }>;
  } | null | undefined;
  project: {
    id: string;
    yearFrom: number;
    yearTo: number;
    defaultYear: number | null;
    sceneryNames: unknown;
    nodes: Array<{
      id: string;
      name: string;
      tier: number;
      type: string;
    }>;
  };
  selectedScenery?: number;
  onOpenUnite?: (nodeId: string, sceneryId: string) => void;
}

// ============================================================
// Main Component
// ============================================================

export function NodeFormDialog({
  open,
  onOpenChange,
  projectId,
  parentNodeId,
  editNode,
  project,
  selectedScenery = 0,
  onOpenUnite,
}: Props) {
  const utils = trpc.useUtils();
  const isEditing = !!editNode;

  // --- Form state ---
  const [constante, setConstante] = useState(true);
  const [variableName, setVariableName] = useState("");
  const [variableDescription, setVariableDescription] = useState("");
  const [variableUnidad, setVariableUnidad] = useState("");
  const [loading, setLoading] = useState(false);

  const [calculos, setCalculos] = useState<CalcItem[]>([]);
  const [sendOperations, setSendOperations] = useState<string[]>([]);

  const [distShape, setDistShape] = useState<DistributionShape>({
    ...defaultDistShape,
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAllYearsModal, setShowAllYearsModal] = useState(false);
  const [showDistGuide, setShowDistGuide] = useState(false);

  const [sceneryId, setSceneryId] = useState<string | null>(null);
  const [sceneryYears, setSceneryYears] = useState<Record<string, number>>({});

  const [chartKey, setChartKey] = useState(0);

  // --- Assumption metadata state ---
  const [showAssumptions, setShowAssumptions] = useState(false);
  const [assumptionSource, setAssumptionSource] = useState("");
  const [assumptionOwner, setAssumptionOwner] = useState("");
  const [assumptionNotes, setAssumptionNotes] = useState("");
  const [constraintMin, setConstraintMin] = useState("");
  const [constraintMax, setConstraintMax] = useState("");
  const [fitMethod, setFitMethod] = useState("");
  type DisplayFormatOption = "currency" | "percent" | "integer" | "decimal" | "multiplier" | null;
  const [displayFormat, setDisplayFormat] = useState<DisplayFormatOption>(null);

  // --- Determine tier ---
  const parentNode = parentNodeId
    ? project.nodes.find((n) => n.id === parentNodeId)
    : null;
  const tier = parentNode ? parentNode.tier + 1 : 0;
  const defaultYear = project.defaultYear ?? project.yearFrom;

  const availableVariables = project.nodes.filter((n) => {
    if (isEditing && n.id === editNode?.id) return false;
    return true;
  });

  useEffect(() => {
    if (open && isEditing && editNode) {
      setLoading(true);
      setConstante(editNode.type === "CONSTANT");
      setVariableName(editNode.name);
      setVariableDescription(editNode.description ?? "");

      const formula = editNode.formula as string[] | null;
      const newFormula = editNode.newFormula as CalcItem[] | null;
      setSendOperations(formula ?? []);

      // If newFormula exists, use it directly; otherwise reconstruct from formula tokens
      if (newFormula && newFormula.length > 0) {
        setCalcusos(newFormula);
      } else if (formula && formula.length > 0) {
        const reconstructed: CalcItem[] = formula.map((token) => {
          const isOperator = (OPERATORS as readonly string[]).includes(token) || token in OPERATOR_LABELS;
          if (!isOperator) {
            // Token is a node ID (UUID) or a custom numeric value
            const node = project.nodes.find((n) => n.id === token);
            return { name: node?.name ?? token, operator: false, id: token };
          }
          return { name: token, operator: true, id: token };
        });
        setCalcusos(reconstructed);
      } else {
        setCalcusos([]);
      }

      const shapes = editNode.distributionShape as DistributionShape[] | null;
      if (shapes && shapes.length > 0) {
        setDistShape({ ...defaultDistShape, ...shapes[0] });
      } else {
        setDistShape({ ...defaultDistShape });
      }

      const scenery = editNode.sceneries[selectedScenery];
      if (scenery) {
        const years = (scenery.years as Record<string, number>) ?? {};
        setVariableUnidad(String(years[String(defaultYear)] ?? ""));
        setSceneryId(scenery.id);
        setSceneryYears(years);
      }

      // Load assumption metadata
      const ed = editNode as any;
      setAssumptionSource(ed?.assumptionSource ?? "");
      setAssumptionOwner(ed?.assumptionOwner ?? "");
      setAssumptionNotes(ed?.assumptionNotes ?? "");
      setConstraintMin(ed?.constraintMin != null ? String(ed.constraintMin) : "");
      setConstraintMax(ed?.constraintMax != null ? String(ed.constraintMax) : "");
      setFitMethod(ed?.fitMethod ?? "");
      setDisplayFormat((editNode.displayFormat as DisplayFormatOption) ?? null);

      setLoading(false);
      setChartKey((k) => k + 1);
    } else if (open && !isEditing) {
      // Reset form for create
      setConstante(tier !== 0);
      setVariableName("");
      setVariableDescription("");
      setVariableUnidad("");
      setCalcusos([]);
      setSendOperations([]);
      setDistShape({ ...defaultDistShape });
      setSceneryId(null);
      setSceneryYears({});
      setAssumptionSource("");
      setAssumptionOwner("");
      setAssumptionNotes("");
      setConstraintMin("");
      setConstraintMax("");
      setFitMethod("");
      setDisplayFormat(null);
      setShowAssumptions(false);
      setChartKey((k) => k + 1);
    }
  }, [open, editNode, isEditing, selectedScenery, defaultYear, tier]);

  function setCalcusos(items: CalcItem[]) {
    setCalculos(items);
  }

  // --- tRPC mutations ---
  const createNode = trpc.node.create.useMutation({
    onSuccess: () => {
      utils.project.getById.invalidate({ id: projectId });
      onOpenChange(false);
      toast.success("Node created");
    },
    onError: (err) => toast.error(err.message),
  });

  const updateNode = trpc.node.update.useMutation({
    onSuccess: () => {
      utils.project.getById.invalidate({ id: projectId });
      onOpenChange(false);
      toast.success("Node updated");
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteNodeMut = trpc.node.delete.useMutation({
    onSuccess: () => {
      utils.project.getById.invalidate({ id: projectId });
      onOpenChange(false);
      toast.success("Node deleted");
    },
    onError: (err) => toast.error(err.message),
  });

  const updateSceneryMut = trpc.scenery.update.useMutation();

  // --- Formula builder functions ---

  /**
   */
  function addVariable(variable: { id: string; name: string }) {
    if (calculos.length > 0 && !calculos[calculos.length - 1].operator) {
      toast.error("Add an operator between variables");
      return;
    }
    setCalculos((prev) => [
      ...prev,
      { name: variable.name, operator: false, id: variable.id },
    ]);
    setSendOperations((prev) => [...prev, variable.id]);
  }

  /**
   */
  function addCalculo(operator: string) {
    if (calculos.length > 0 && calculos[calculos.length - 1].operator
        && !["(", ")"].includes(operator) && !["(", ")"].includes(calculos[calculos.length - 1].name)) {
      toast.error("Cannot add consecutive operators");
      return;
    }
    setCalculos((prev) => [
      ...prev,
      { name: operator, operator: true, id: operator },
    ]);
    setSendOperations((prev) => [...prev, operator]);
  }

  /**
   */
  function removeCalculoItem(index: number) {
    setCalculos((prev) => prev.filter((_, i) => i !== index));
    setSendOperations((prev) => prev.filter((_, i) => i !== index));
  }

  /**
   */
  function reorderCalculo(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return;
    setCalculos((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setSendOperations((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }

  // --- Submit ---

  /**
   */
  function handleSubmit() {
    if (!variableName.trim()) {
      toast.error("The name is required.");
      return;
    }

    let unitValue = variableUnidad;
    if (unitValue && unitValue.includes("%")) {
      const numVal = parseFloat(unitValue.replace("%", ""));
      unitValue = String(numVal / 100);
    }

    const data = {
      name: variableName,
      description: variableDescription || null,
      type: constante ? ("CONSTANT" as const) : ("VARIABLE" as const),
      unit: unitValue || null,
      formula: sendOperations.length > 0 ? sendOperations : null,
      newFormula: calculos.length > 0 ? calculos : null,
      distributionShape: [
        {
          name:
            distShape.name !== "SyntaxError" ? distShape.name : "Normal",
          mean: Number(distShape.mean) || 0,
          stDev: Number(distShape.stDev) || 0,
          min: Number(distShape.min) || 0,
          max: Number(distShape.max) || 0,
          mode: Number(distShape.mode) || 0,
          rate: Number(distShape.rate) || 0,
          lamda: Number(distShape.lamda) || 0,
          trials: Number(distShape.trials) || 0,
          probability: Number(distShape.probability) || 0,
          form: Number(distShape.form) || 0,
          scale: Number(distShape.scale) || 0,
          alpha: Number(distShape.alpha) || 0,
          beta: Number(distShape.beta) || 0,
          success: Number(distShape.success) || 0,
          population: Number(distShape.population) || 0,
          type: distShape.type,
        },
      ],
    };

    const assumptionData = {
      assumptionSource: assumptionSource || null,
      assumptionOwner: assumptionOwner || null,
      assumptionNotes: assumptionNotes || null,
      constraintMin: constraintMin ? parseFloat(constraintMin) : null,
      constraintMax: constraintMax ? parseFloat(constraintMax) : null,
      fitMethod: fitMethod || null,
      displayFormat: displayFormat || null,
    };

    if (isEditing && editNode) {
      updateNode.mutate({
        id: editNode.id,
        ...data,
        ...assumptionData,
        newFormula: data.newFormula as any,
      });

      if (sceneryId && unitValue) {
        const updatedYears = {
          ...sceneryYears,
          [String(defaultYear)]: parseFloat(unitValue) || 0,
        };
        updateSceneryMut.mutate({ id: sceneryId, years: updatedYears });
      }
    } else {
      createNode.mutate({
        projectId,
        parentNodeId: parentNodeId,
        tier,
        ...data,
        ...assumptionData,
        newFormula: data.newFormula as any,
        hiddenTable: false,
        hiddenNode: false,
      });
    }
  }

  /**
   */
  function handleDelete() {
    if (!editNode) return;
    setShowDeleteConfirm(true);
  }

  function confirmDelete() {
    if (!editNode) return;
    deleteNodeMut.mutate({ id: editNode.id as any });
    setShowDeleteConfirm(false);
  }

  const [showTypeChangeWarning, setShowTypeChangeWarning] = useState(false);
  const [pendingTypeChange, setPendingTypeChange] = useState<boolean | null>(null);

  /**
   */
  function toggleSwitch(isConst: boolean) {
    if (isEditing && isConst !== constante) {
      setPendingTypeChange(isConst);
      setShowTypeChangeWarning(true);
    } else {
      setConstante(isConst);
    }
  }

  function confirmTypeChange() {
    if (pendingTypeChange !== null) {
      setConstante(pendingTypeChange);
    }
    setShowTypeChangeWarning(false);
    setPendingTypeChange(null);
  }

  /**
   */
  function handleUnitChange(value: string) {
    setVariableUnidad(value);
  }

  // --- Distribution shape update helpers ---
  function updateDistParam(key: keyof DistributionShape, value: string) {
    let processedValue: string | number = value;
    if (typeof value === "string" && value.includes("%")) {
      const numVal = parseFloat(value.replace("%", ""));
      processedValue = numVal / 100;
    }
    setDistShape((prev) => ({
      ...prev,
      [key]: processedValue,
    }));
    setChartKey((k) => k + 1);
  }

  const formulaPreview = useMemo(() => {
    if (constante || sendOperations.length === 0) return null;
    try {
      // Build expression string from formula tokens
      const parts: string[] = [];
      for (const token of sendOperations) {
        const isOperator = (OPERATORS as readonly string[]).includes(token) || token in OPERATOR_LABELS;
        if (!isOperator) {
          // Token is a node ID (UUID) or a custom numeric value — look up the node's value from scenery data
          const node = editNode
            ? (project.nodes as Array<{ id: string; name: string; tier: number; type: string; sceneries?: Array<{ name: string; years: unknown }> }>)
                .find((n) => n.id === token)
            : null;
          if (node && "sceneries" in node && Array.isArray((node as any).sceneries)) {
            const sceneries = (node as any).sceneries;
            const scenery = sceneries[selectedScenery];
            if (scenery) {
              const years = (scenery.years as Record<string, number>) ?? {};
              parts.push(String(years[String(defaultYear)] ?? 0));
              continue;
            }
          }
          // If not found as a node, treat as a literal numeric string
          parts.push(token);
        } else {
          parts.push(token);
        }
      }
      const result = evaluateExpression(parts.join(" "));
      if (result === null || isNaN(result)) return null;
      return result;
    } catch {
      return null;
    }
  }, [sendOperations, constante, editNode, project, selectedScenery, defaultYear]);

  /**
   * Saves current value to scenery first, then opens modal.
   */
  function handleOpenUnite() {
    if (!editNode || !sceneryId) return;

    if (variableUnidad) {
      let val = variableUnidad;
      if (val.includes("%")) {
        val = String(parseFloat(val.replace("%", "")) / 100);
      }
      const updatedYears = {
        ...sceneryYears,
        [String(defaultYear)]: parseFloat(val) || 0,
      };
      updateSceneryMut.mutate({ id: sceneryId, years: updatedYears });
      setSceneryYears(updatedYears);
    }

    if (onOpenUnite) {
      onOpenUnite(editNode.id, sceneryId);
    }
  }

  if (!open) return null;

  const isPending = createNode.isPending || updateNode.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-5xl w-full max-h-[90vh] overflow-y-auto"
        onClose={() => onOpenChange(false)}
      >
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit variable" : "Create variable"}
          </DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-neutral-200 border-t-neutral-600" />
          </div>
        )}

        {!loading && (
          <div className="space-y-5">
            <NodeFormFields
              constante={constante}
              variableName={variableName}
              variableDescription={variableDescription}
              isEditing={isEditing}
              onToggleSwitch={toggleSwitch}
              onNameChange={setVariableName}
              onDescriptionChange={setVariableDescription}
            />

            {!constante && (
              <FormulaBuilder
                calculos={calculos}
                sendOperations={sendOperations}
                availableVariables={availableVariables}
                formulaPreview={formulaPreview}
                onAddVariable={addVariable}
                onAddCalculo={addCalculo}
                onAddCustom={(value) => {
                  setCalculos((prev) => [...prev, { name: value, operator: false }]);
                  setSendOperations((prev) => [...prev, value]);
                }}
                onRemoveItem={removeCalculoItem}
                onReorder={reorderCalculo}
              />
            )}

            {constante && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left column: Value editor */}
                <div>
                  <Label className="text-sm">Edit Values</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center rounded-lg overflow-hidden border border-neutral-200 flex-1">
                      <span className="px-3 py-2.5 bg-neutral-100 text-neutral-600 text-sm font-semibold whitespace-nowrap">
                        {defaultYear} :
                      </span>
                      <input
                        type="text"
                        value={variableUnidad}
                        onChange={(e) => handleUnitChange(e.target.value)}
                        onKeyDown={(e) => {
                          if (
                            !/[0-9%.\\-]/.test(e.key) &&
                            e.key !== "Backspace" &&
                            e.key !== "Tab"
                          ) {
                            e.preventDefault();
                          }
                        }}
                        className="px-3 py-2.5 bg-neutral-50 text-neutral-900 text-base border-l border-neutral-200 w-40 outline-none focus:bg-white transition-colors"
                      />
                    </div>
                    {isEditing && sceneryId && (
                      <button
                        type="button"
                        onClick={() => setShowAllYearsModal(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 text-sm font-medium text-neutral-600 whitespace-nowrap cursor-pointer hover:text-neutral-900 hover:bg-neutral-50 transition-colors"
                      >
                        All years
                      </button>
                    )}
                  </div>

                  {/* Display format selector */}
                  <div className="mt-3">
                    <Label className="text-xs text-neutral-500">Display as</Label>
                    <div className="flex rounded-lg border border-neutral-200/60 overflow-hidden mt-1.5 w-fit">
                      {([
                        { key: null, label: "Auto", hint: "Infer from unit" },
                        { key: "currency", label: "€", hint: "Currency" },
                        { key: "percent", label: "%", hint: "Percentage" },
                        { key: "integer", label: "#", hint: "Integer" },
                        { key: "decimal", label: ".00", hint: "Decimal" },
                        { key: "multiplier", label: "×", hint: "Multiplier" },
                      ] as const).map((opt) => (
                        <button
                          key={String(opt.key)}
                          type="button"
                          title={opt.hint}
                          onClick={() => setDisplayFormat(opt.key)}
                          className={`px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                            displayFormat === opt.key
                              ? "bg-teal-600 text-white"
                              : "bg-white text-neutral-500 hover:bg-neutral-50"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Distribution shape</Label>
                      <div className="flex items-center gap-1.5">
                        <select
                          value={distShape.name}
                          onChange={(e) => {
                            setDistShape((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }));
                            setChartKey((k) => k + 1);
                          }}
                          className="h-9 rounded-lg border border-neutral-200 px-3 text-sm text-neutral-600 focus:outline-none focus:ring-2 focus:ring-teal-300/50"
                        >
                          {DISTRIBUTION_NAMES.map((name) => (
                            <option key={name} value={name}>
                              {name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setShowDistGuide(true)}
                          className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-neutral-200 text-neutral-400 hover:text-neutral-700 hover:border-neutral-300 transition-colors cursor-pointer"
                          title="Distribution guide"
                        >
                          <HelpCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <DistributionParams dist={distShape} onChange={updateDistParam} />
                  </div>
                </div>

                {/* Right column: Distribution chart preview */}
                <div>
                  <Label className="text-sm">Distribution Preview</Label>
                  <div className="mt-2">
                    <DistributionChartPreview dist={distShape} chartKey={chartKey} />
                  </div>
                </div>
              </div>
            )}
            {/* Assumptions Section (Collapsible) — constants only */}
            {constante && (
            <div className="border border-neutral-200/60 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowAssumptions(!showAssumptions)}
                className="flex items-center justify-between w-full px-4 py-3 bg-neutral-50 hover:bg-teal-50 transition-colors text-left"
              >
                <span className="text-sm font-medium text-neutral-700">
                  Assumption Metadata
                </span>
                {showAssumptions ? (
                  <ChevronDown className="h-4 w-4 text-neutral-400" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-neutral-400" />
                )}
              </button>
              {showAssumptions && (
                <div className="p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-neutral-500">Source</Label>
                      <Input
                        value={assumptionSource}
                        onChange={(e) => setAssumptionSource(e.target.value)}
                        placeholder="e.g. Market data Q3 2025"
                        className="mt-1 h-9 text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-neutral-500">Owner</Label>
                      <Input
                        value={assumptionOwner}
                        onChange={(e) => setAssumptionOwner(e.target.value)}
                        placeholder="e.g. Finance team"
                        className="mt-1 h-9 text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-neutral-500">Fit Method</Label>
                      <select
                        value={fitMethod}
                        onChange={(e) => setFitMethod(e.target.value)}
                        className="mt-1 h-9 w-full rounded-lg border border-neutral-200 px-3 text-sm text-neutral-600 focus:outline-none focus:ring-2 focus:ring-teal-300/50"
                      >
                        <option value="">Select...</option>
                        <option value="MLE">MLE (Maximum Likelihood)</option>
                        <option value="Expert estimate">Expert estimate</option>
                        <option value="Historical">Historical data</option>
                        <option value="Regression">Regression fit</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs text-neutral-500">Constraint Min</Label>
                        <Input
                          type="number"
                          value={constraintMin}
                          onChange={(e) => setConstraintMin(e.target.value)}
                          placeholder="—"
                          className="mt-1 h-9 text-sm"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-neutral-500">Constraint Max</Label>
                        <Input
                          type="number"
                          value={constraintMax}
                          onChange={(e) => setConstraintMax(e.target.value)}
                          placeholder="—"
                          className="mt-1 h-9 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-neutral-500">Notes</Label>
                    <textarea
                      value={assumptionNotes}
                      onChange={(e) => setAssumptionNotes(e.target.value)}
                      placeholder="Justification, caveats, or references..."
                      rows={2}
                      className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-600 focus:outline-none focus:ring-2 focus:ring-teal-300/50 resize-none"
                    />
                  </div>
                </div>
              )}
            </div>
            )}
          </div>
        )}

        <DialogFooter className="flex justify-between">
          {isEditing && (
            <Button
              type="button"
              variant="outline"
              className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
              onClick={handleDelete}
            >
              Delete variable
            </Button>
          )}
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isPending}
            className="bg-teal-600 text-white hover:bg-teal-700"
          >
            {isPending ? "Saving..." : "Save changes"}
          </Button>
        </DialogFooter>

        {showTypeChangeWarning && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center backdrop-modal">
            <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl border border-neutral-200/60">
              <h3 className="text-base font-bold text-neutral-900 mb-2">Change type?</h3>
              <p className="text-sm text-neutral-500 mb-5">
                Changing the node type may cause associated data to be lost. Do you want to continue?
              </p>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowTypeChangeWarning(false);
                    setPendingTypeChange(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={confirmTypeChange}
                >
                  Yes, change
                </Button>
              </div>
            </div>
          </div>
        )}

        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center backdrop-modal">
            <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl border border-neutral-200/60">
              <h3 className="text-base font-bold text-neutral-900 mb-2">Are you sure?</h3>
              <p className="text-sm text-neutral-500 mb-5">
                You will not be able to reverse this action.
              </p>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={confirmDelete}
                  disabled={deleteNodeMut.isPending}
                >
                  {deleteNodeMut.isPending ? "Deleting..." : "Yes, delete"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>

      <DistributionGuideModal
        open={showDistGuide}
        onOpenChange={setShowDistGuide}
        currentDistName={distShape.name}
        onSelectDistribution={(name) => {
          setDistShape((prev) => ({ ...prev, name }));
          setChartKey((k) => k + 1);
        }}
      />

      {isEditing && sceneryId && (
        <AllYearsModal
          open={showAllYearsModal}
          onOpenChange={setShowAllYearsModal}
          nodeName={variableName}
          years={sceneryYears}
          defaultYear={defaultYear}
          yearFrom={project.yearFrom}
          yearTo={project.yearTo}
          onSave={(updatedYears) => {
            setSceneryYears(updatedYears);
            const defaultVal = updatedYears[String(defaultYear)];
            if (defaultVal !== undefined) {
              setVariableUnidad(String(defaultVal));
            }
            updateSceneryMut.mutate({ id: sceneryId, years: updatedYears });
            utils.project.getById.invalidate({ id: projectId });
          }}
        />
      )}
    </Dialog>
  );
}
