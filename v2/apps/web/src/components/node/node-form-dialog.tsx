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
import { Database, X } from "lucide-react";
import {
  type DistributionShape,
  defaultDistShape,
  DISTRIBUTION_NAMES,
  getDistributionChartData,
  DistParam,
  DistributionChartPreview,
  DistributionParams,
} from "@/components/shared/distribution-chart";
import { evaluateExpression, OPERATORS, OPERATOR_LABELS } from "@ztris/shared";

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
  id?: number | string;
  img?: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: number;
  parentNodeId: number | null;
  editNode: {
    id: number;
    name: string;
    description: string | null;
    type: string;
    unit: string | null;
    tier: number;
    formula: unknown;
    newFormula: unknown;
    distributionShape: unknown;
    sceneries: Array<{
      id: number;
      name: string;
      years: unknown;
      dynamicYears: unknown;
    }>;
  } | null | undefined;
  project: {
    id: number;
    yearFrom: number;
    yearTo: number;
    defaultYear: number | null;
    sceneryNames: unknown;
    nodes: Array<{
      id: number;
      name: string;
      tier: number;
      type: string;
    }>;
  };
  selectedScenery?: number;
  onOpenUnite?: (nodeId: number, sceneryId: number) => void;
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
  const [sendOperations, setSendOperations] = useState<(number | string)[]>([]);

  const [distShape, setDistShape] = useState<DistributionShape>({
    ...defaultDistShape,
  });

  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customValue, setCustomValue] = useState("");

  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [sceneryId, setSceneryId] = useState<number | null>(null);
  const [sceneryYears, setSceneryYears] = useState<Record<string, number>>({});

  const [chartKey, setChartKey] = useState(0);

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

      const formula = editNode.formula as (number | string)[] | null;
      const newFormula = editNode.newFormula as CalcItem[] | null;
      setCalcusos(newFormula ?? []);
      setSendOperations(formula ?? []);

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
      setChartKey((k) => k + 1);
    }
  }, [open, editNode, isEditing, selectedScenery, defaultYear, tier]);

  function setCalcusos(items: CalcItem[]) {
    setCalculos(items);
  }

  // --- tRPC mutations ---
  // @ts-expect-error - tRPC type instantiation too deep with Prisma JSON types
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
  function addVariable(variable: { id: number; name: string }) {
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
  function addCustom() {
    if (!customValue) return;
    let value = customValue;
    if (value.includes("%")) {
      const numVal = parseFloat(value.replace("%", ""));
      value = String(numVal / 100);
    }
    setCalculos((prev) => [...prev, { name: value, operator: false }]);
    setSendOperations((prev) => [...prev, value]);
    setCustomValue("");
    setShowCustomInput(false);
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

  /**
   */
  function isInFormula(id: number | string): boolean {
    return sendOperations.includes(id);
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

    if (isEditing && editNode) {
      updateNode.mutate({
        id: editNode.id,
        ...data,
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
    deleteNodeMut.mutate({ id: editNode.id });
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
        if (typeof token === "number") {
          // Look up the node's value from scenery data
          const node = editNode
            ? (project.nodes as Array<{ id: number; name: string; tier: number; type: string; sceneries?: Array<{ name: string; years: unknown }> }>)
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
          parts.push("0");
        } else {
          parts.push(String(token));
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
        className="max-w-lg max-h-[90vh] overflow-y-auto"
        onClose={() => onOpenChange(false)}
      >
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit variable" : "Create variable"}
          </DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        )}

        {!loading && (
          <div className="space-y-4">
            <div className="flex rounded-lg border overflow-hidden">
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  constante
                    ? "bg-[#000f55] text-white"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                }`}
                onClick={() => toggleSwitch(true)}
              >
                Constant
              </button>
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  !constante
                    ? "bg-[#000f55] text-white"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                }`}
                onClick={() => toggleSwitch(false)}
              >
                Variable
              </button>
            </div>

            <div>
              <Label className="text-sm">Variable name (*)</Label>
              <Input
                value={variableName}
                onChange={(e) => setVariableName(e.target.value)}
                placeholder="Insert a name"
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-sm">Description</Label>
              <textarea
                value={variableDescription}
                onChange={(e) => setVariableDescription(e.target.value)}
                placeholder="Insert a description"
                className="mt-1 w-full rounded-md border px-3 py-2 text-sm min-h-[60px]"
              />
            </div>

            {!constante && (
              <>
                <div>
                  <Label className="text-sm">Add variable</Label>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {availableVariables.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => addVariable(v)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs border transition-colors ${
                          isInFormula(v.id)
                            ? "bg-purple-100 border-purple-300 text-purple-700"
                            : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        <Database className="h-3 w-3" />
                        {v.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm">Add operators</Label>
                  <div className="flex flex-wrap gap-1 mt-2">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowCustomInput(!showCustomInput)}
                        className="px-2 py-1 rounded-lg text-xs bg-blue-100 text-blue-800 font-bold border border-blue-200"
                      >
                        custom
                      </button>
                      {showCustomInput && (
                        <div className="absolute top-full mt-1 left-0 z-10 bg-white border rounded-lg shadow-lg p-2 flex gap-1">
                          <input
                            type="text"
                            value={customValue}
                            onChange={(e) => setCustomValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") addCustom();
                            }}
                            className="w-20 h-7 rounded border px-2 text-xs"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={addCustom}
                            className="h-7 px-2 rounded bg-[#000f55] text-white text-xs"
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </div>
                    {Object.entries(OPERATOR_LABELS).map(([op, label]) => (
                      <button
                        key={op}
                        type="button"
                        onClick={() => addCalculo(op)}
                        className="px-2 py-1 rounded-lg text-xs bg-gray-50 border border-gray-200 hover:bg-gray-100 font-mono"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {calculos.length > 0 && (
                  <div>
                    <Label className="text-sm">Calculation</Label>
                    <div className="flex flex-wrap gap-1 mt-2 p-2 border rounded-lg bg-gray-50 min-h-[40px]">
                      {calculos.map((item, i) => (
                        <button
                          key={i}
                          type="button"
                          draggable
                          onDragStart={() => setDragIndex(i)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.currentTarget.classList.add("ring-2", "ring-primary/40");
                          }}
                          onDragLeave={(e) => {
                            e.currentTarget.classList.remove("ring-2", "ring-primary/40");
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.currentTarget.classList.remove("ring-2", "ring-primary/40");
                            if (dragIndex !== null) {
                              reorderCalculo(dragIndex, i);
                              setDragIndex(null);
                            }
                          }}
                          onDragEnd={() => setDragIndex(null)}
                          onClick={() => removeCalculoItem(i)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-grab active:cursor-grabbing transition-colors hover:bg-red-50 hover:border-red-200 hover:scale-105 ${
                            item.operator
                              ? "bg-blue-50 border border-blue-200 text-blue-700 font-mono"
                              : "bg-purple-50 border border-purple-200 text-purple-700"
                          } ${dragIndex === i ? "opacity-50" : ""}`}
                        >
                          {!item.operator && (
                            <Database className="h-3 w-3" />
                          )}
                          {item.name}
                          <X className="h-3 w-3 ml-1 opacity-50" />
                        </button>
                      ))}
                    </div>
                    {formulaPreview !== null && (
                      <div className="mt-2 text-xs text-muted-foreground">
                        Result: <span className="font-medium text-foreground">€{formulaPreview.toLocaleString("de-DE", { minimumFractionDigits: 2 })}</span>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {constante && (
              <div>
                <Label className="text-sm">Edit Values</Label>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center rounded-lg overflow-hidden border flex-1">
                    <span className="px-3 py-2 bg-cyan-100 text-[#000f55] text-sm font-medium whitespace-nowrap">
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
                      className="px-3 py-2 bg-cyan-100 text-[#000f55] text-sm border-l w-32 outline-none"
                    />
                  </div>
                  {isEditing && sceneryId && (
                    <button
                      type="button"
                      onClick={handleOpenUnite}
                      className="text-[#000f55] text-sm whitespace-nowrap cursor-pointer hover:underline"
                      style={{
                        fontWeight: 400,
                        fontSize: "14px",
                        lineHeight: "17.5px",
                      }}
                    >
                      Ver todos los años
                    </button>
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Distribution shape</Label>
                    <select
                      value={distShape.name}
                      onChange={(e) => {
                        setDistShape((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }));
                        setChartKey((k) => k + 1);
                      }}
                      className="h-8 rounded border px-2 text-xs"
                    >
                      {DISTRIBUTION_NAMES.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Now uses shared DistributionChartPreview component */}
                  <DistributionChartPreview dist={distShape} chartKey={chartKey} />

                  {/* Now uses shared DistributionParams component */}
                  <DistributionParams dist={distShape} onChange={updateDistParam} />
                </div>
              </div>
            )}
          </div>
        )}

        <DialogFooter className="flex justify-between">
          {isEditing && (
            <Button
              type="button"
              variant="outline"
              className="border-red-200 text-red-600 hover:bg-red-50"
              onClick={handleDelete}
            >
              Delete variable
            </Button>
          )}
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isPending}
            className="bg-[#000f55] text-white hover:bg-[#000f55]/90"
          >
            {isPending ? "Saving..." : "Save changes"}
          </Button>
        </DialogFooter>

        {showTypeChangeWarning && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl">
              <h3 className="text-lg font-bold mb-2">Change type?</h3>
              <p className="text-sm text-muted-foreground mb-4">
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
                  className="bg-[#000f55] text-white"
                  onClick={confirmTypeChange}
                >
                  Yes, change
                </Button>
              </div>
            </div>
          </div>
        )}

        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-xl">
              <h3 className="text-lg font-bold mb-2">Are you sure?</h3>
              <p className="text-sm text-muted-foreground mb-4">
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
    </Dialog>
  );
}
