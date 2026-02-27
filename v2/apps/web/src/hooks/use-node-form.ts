"use client";

import { useState, useEffect, useMemo } from "react";
import { trpc } from "@/lib/trpc-client";
import { toast } from "sonner";
import { evaluateExpression, type CalcItem } from "@ztris/shared";
import {
  type DistributionShape,
  defaultDistShape,
} from "@/components/shared/distribution-chart";

interface UseNodeFormParams {
  open: boolean;
  projectId: string;
  parentNodeId: string | null;
  editNode: {
    id: string;
    name: string;
    description: string | null;
    type: string;
    unit: string | null;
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
  selectedScenery: number;
  onOpenChange: (open: boolean) => void;
  onOpenUnite?: (nodeId: string, sceneryId: string) => void;
}

export function useNodeForm({
  open,
  projectId,
  parentNodeId,
  editNode,
  project,
  selectedScenery,
  onOpenChange,
  onOpenUnite,
}: UseNodeFormParams) {
  const utils = trpc.useUtils();
  const isEditing = !!editNode;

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
  const [showTypeChangeWarning, setShowTypeChangeWarning] = useState(false);
  const [pendingTypeChange, setPendingTypeChange] = useState<boolean | null>(null);

  // Assumption metadata
  const [assumptionSource, setAssumptionSource] = useState("");
  const [assumptionOwner, setAssumptionOwner] = useState("");
  const [assumptionNotes, setAssumptionNotes] = useState("");
  const [constraintMin, setConstraintMin] = useState("");
  const [constraintMax, setConstraintMax] = useState("");
  const [fitMethod, setFitMethod] = useState("");

  const [sceneryId, setSceneryId] = useState<string | null>(null);
  const [sceneryYears, setSceneryYears] = useState<Record<string, number>>({});
  const [chartKey, setChartKey] = useState(0);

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
      setSendOperations(formula ? formula.map(String) : []);

      if (newFormula && newFormula.length > 0) {
        // Refresh display names from current project nodes
        const refreshed = newFormula.map((item) => {
          if (!item.operator && item.id) {
            const node = project.nodes.find((n) => n.id === item.id);
            return node ? { ...item, name: node.name } : item;
          }
          return item;
        });
        setCalculos(refreshed);
      } else if (formula && formula.length > 0) {
        // Reconstruct calculos from the raw formula tokens
        const reconstructed: CalcItem[] = formula.map((token) => {
          const node = project.nodes.find((n) => n.id === String(token));
          if (node) {
            return { id: String(token), name: node.name, operator: false };
          }
          return { id: String(token), name: String(token), operator: true };
        });
        setCalculos(reconstructed);
      } else {
        setCalculos([]);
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

      setLoading(false);
      setChartKey((k) => k + 1);
    } else if (open && !isEditing) {
      setConstante(tier !== 0);
      setVariableName("");
      setVariableDescription("");
      setVariableUnidad("");
      setCalculos([]);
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
      setChartKey((k) => k + 1);
    }
  }, [open, editNode, isEditing, selectedScenery, defaultYear, tier]);

  const createNode = trpc.node.create.useMutation({
    onSuccess: () => {
      utils.project.getById.invalidate({ id: projectId });
      onOpenChange(false);
      toast.success("Node created");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateNode = trpc.node.update.useMutation({
    onSuccess: () => {
      utils.project.getById.invalidate({ id: projectId });
      onOpenChange(false);
      toast.success("Node updated");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteNodeMut = trpc.node.delete.useMutation({
    onSuccess: () => {
      utils.project.getById.invalidate({ id: projectId });
      onOpenChange(false);
      toast.success("Node deleted");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateSceneryMut = trpc.scenery.update.useMutation();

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

  function removeCalculoItem(index: number) {
    setCalculos((prev) => prev.filter((_, i) => i !== index));
    setSendOperations((prev) => prev.filter((_, i) => i !== index));
  }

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
          name: distShape.name !== "SyntaxError" ? distShape.name : "Normal",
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

  function handleDelete() {
    if (!editNode) return;
    setShowDeleteConfirm(true);
  }

  function confirmDelete() {
    if (!editNode) return;
    deleteNodeMut.mutate({ id: editNode.id });
    setShowDeleteConfirm(false);
  }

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

  function cancelTypeChange() {
    setShowTypeChangeWarning(false);
    setPendingTypeChange(null);
  }

  function handleUnitChange(value: string) {
    setVariableUnidad(value);
  }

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
      const parts: string[] = [];
      for (const token of sendOperations) {
        const node = editNode
          ? (project.nodes as Array<{ id: string; name: string; tier: number; type: string; sceneries?: Array<{ name: string; years: unknown }> }>)
              .find((n) => n.id === token)
          : null;
        if (node) {
          if ("sceneries" in node && Array.isArray((node as any).sceneries)) {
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

  const isPending = createNode.isPending || updateNode.isPending;

  return {
    // State
    isEditing,
    constante,
    variableName,
    setVariableName,
    variableDescription,
    setVariableDescription,
    variableUnidad,
    loading,
    calculos,
    sendOperations,
    distShape,
    setDistShape,
    showDeleteConfirm,
    showTypeChangeWarning,
    sceneryId,
    chartKey,
    defaultYear,
    availableVariables,
    formulaPreview,
    isPending,

    // Assumption metadata
    assumptionSource,
    setAssumptionSource,
    assumptionOwner,
    setAssumptionOwner,
    assumptionNotes,
    setAssumptionNotes,
    constraintMin,
    setConstraintMin,
    constraintMax,
    setConstraintMax,
    fitMethod,
    setFitMethod,

    // Handlers
    toggleSwitch,
    confirmTypeChange,
    cancelTypeChange,
    handleUnitChange,
    updateDistParam,
    handleSubmit,
    handleDelete,
    confirmDelete,
    setShowDeleteConfirm,
    handleOpenUnite,
    addVariable,
    addCalculo,
    removeCalculoItem,
    reorderCalculo,
    onAddCustom: (value: string) => {
      setCalculos((prev) => [...prev, { name: value, operator: false }]);
      setSendOperations((prev) => [...prev, value]);
    },
    deleteNodeMut,
    incrementChartKey: () => setChartKey((k) => k + 1),
  };
}
