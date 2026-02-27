"use client";

import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc-client";
import { toast } from "sonner";
import type { CalcItem } from "@ztris/shared";

interface DynamicYear {
  year: number;
  formula: Array<{
    formula: (number | string)[];
    showFormula?: CalcItem[];
  }>;
}

interface SceneryData {
  id?: string;
  name: string;
  years: Record<string, number>;
  dynamicYears?: DynamicYear[] | null;
  status: number;
}

interface UseUniteModalParams {
  open: boolean;
  nodeId: string;
  projectId: string;
  defaultYear: number;
  onOpenChange: (open: boolean) => void;
  onRefresh?: () => void;
}

export function useUniteModal({
  open,
  nodeId,
  projectId,
  defaultYear,
  onOpenChange,
  onRefresh,
}: UseUniteModalParams) {
  const utils = trpc.useUtils();

  const [loading, setLoading] = useState(false);
  const [nodeName, setNodeName] = useState("");
  const [sceneries, setSceneries] = useState<SceneryData[]>([]);
  const [selectedEscenary, setSelectedEscenary] = useState<string>("#");
  const [showForm, setShowForm] = useState(false);
  const [modelName, setModelName] = useState("");
  const [modelYears, setModelYears] = useState<Record<string, number>>({});
  const [modelLocked, setModelLocked] = useState(false);
  const [percentageGrowth, setPercentageGrowth] = useState<number>(0);
  const [chartKey, setChartKey] = useState(0);
  const [unite, setUnite] = useState<number>(0);

  const [showMenuOperation, setShowMenuOperation] = useState(false);
  const [selectedDynamicYear, setSelectedDynamicYear] = useState<number | null>(null);
  const [calculos, setCalculos] = useState<CalcItem[]>([]);
  const [sendOperations, setSendOperations] = useState<(number | string)[]>([]);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customValue, setCustomValue] = useState("");
  const [variables, setVariables] = useState<Array<{ name: string; id: string }>>([]);
  const [oldEscenaryId, setOldEscenaryId] = useState<string | undefined>(undefined);
  const [initialYears, setInitialYears] = useState<Record<string, number>>({});

  const nodeQuery = trpc.node.getById.useQuery(
    { id: nodeId },
    { enabled: open && !!nodeId }
  );

  const updateScenery = trpc.scenery.update.useMutation({
    onSuccess: () => {
      utils.project.getById.invalidate({ id: projectId });
    },
  });

  const createScenery = trpc.scenery.create.useMutation({
    onSuccess: () => {
      utils.project.getById.invalidate({ id: projectId });
      nodeQuery.refetch();
    },
  });

  const updateNodeMut = trpc.node.update.useMutation();

  useEffect(() => {
    if (open && nodeQuery.data) {
      const data = nodeQuery.data;
      setNodeName(data.name);
      setUnite(data.unit ? parseFloat(data.unit) || 0 : 0);
      setPercentageGrowth(data.defaultGrowthPercentage ?? 0);

      const sceneryData = (data.sceneries || []).map((s: any) => ({
        id: s.id,
        name: s.name,
        years: (s.years as Record<string, number>) ?? {},
        dynamicYears: s.dynamicYears as DynamicYear[] | null,
        status: s.status,
      }));
      setSceneries(sceneryData);

      setVariables([
        { name: "Default growth node", id: "1" },
        { name: "Default growth model", id: "2" },
        { name: "Default year value", id: "3" },
      ]);
    }
  }, [open, nodeQuery.data]);

  useEffect(() => {
    if (!open) {
      setSelectedEscenary("#");
      setShowForm(false);
      setModelName("");
      setModelYears({});
      setModelLocked(false);
      setOldEscenaryId(undefined);
      setShowMenuOperation(false);
      setCalculos([]);
      setSendOperations([]);
    }
  }, [open]);

  useEffect(() => {
    if (selectedEscenary !== "#" && Object.keys(modelYears).length > 0) {
      setInitialYears({ ...modelYears });
    }
  }, [selectedEscenary]);

  function handleSelectChange(value: string) {
    if (oldEscenaryId && selectedEscenary !== "#" && sceneries[+selectedEscenary]) {
      const scen = sceneries[+selectedEscenary];
      if (scen.id) {
        updateScenery.mutate({
          id: scen.id,
          years: modelYears,
          dynamicYears: scen.dynamicYears,
        });
      }
    }

    setSelectedEscenary(value);

    if (value !== "#") {
      const scen = sceneries[+value];
      if (scen) {
        setModelName(scen.name);
        setModelYears({ ...scen.years });
        setModelLocked(scen.status === 0);
        setOldEscenaryId(scen.id);
        setChartKey((k) => k + 1);
      }
    }
  }

  function handleYearValueChange(year: string, value: string) {
    let numVal: number;
    if (value.includes("%")) {
      const valueBase = parseFloat(value.replace("%", ""));
      numVal = valueBase / 100;
    } else {
      numVal = parseFloat(value) || 0;
    }

    setModelYears((prev) => {
      const updated = { ...prev, [year]: numVal };
      if (selectedEscenary !== "#") {
        setSceneries((prevSc) => {
          const copy = [...prevSc];
          copy[+selectedEscenary] = {
            ...copy[+selectedEscenary],
            years: updated,
          };
          return copy;
        });
      }
      return updated;
    });
    setChartKey((k) => k + 1);
  }

  function handleTogglePopover(year: string) {
    if (+year <= defaultYear) return;

    setSelectedDynamicYear(+year);
    setShowMenuOperation((prev) => !prev);

    if (selectedEscenary !== "#") {
      const scen = sceneries[+selectedEscenary];
      const dynYears = scen.dynamicYears ?? [];
      const dy = dynYears.find((d) => d.year === +year);
      if (dy && dy.formula[0]) {
        setSendOperations(dy.formula[0].formula ?? []);
        setCalculos(dy.formula[0].showFormula ?? []);
      } else {
        setCalculos([]);
        setSendOperations([]);
      }
    }

    const prevYear = +year - 1;
    if (prevYear !== defaultYear) {
      setVariables((prev) => {
        const filtered = prev.filter((v) => v.id !== "4");
        return [...filtered, { name: `node ${prevYear} value`, id: "4" }];
      });
    } else {
      setVariables((prev) => prev.filter((v) => v.id !== "4"));
    }
  }

  function addVariable(variable: { id: string; name: string }) {
    const newCalculos = [
      ...calculos,
      { name: variable.name, operator: false, id: variable.id },
    ];
    const newOps = [...sendOperations, variable.id];
    setCalculos(newCalculos);
    setSendOperations(newOps);

    if (selectedEscenary !== "#" && selectedDynamicYear) {
      setSceneries((prev) => {
        const copy = [...prev];
        const scen = { ...copy[+selectedEscenary] };
        const dynYears = [...(scen.dynamicYears ?? [])];
        const idx = dynYears.findIndex((d) => d.year === selectedDynamicYear);
        if (idx >= 0) {
          dynYears[idx] = {
            ...dynYears[idx],
            formula: [{ formula: newOps, showFormula: newCalculos }],
          };
        }
        scen.dynamicYears = dynYears;
        copy[+selectedEscenary] = scen;
        return copy;
      });
    }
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

  function addCustom() {
    if (!customValue) return;
    let value = customValue;
    if (value.includes("%")) {
      const numVal = parseFloat(value.replace("%", ""));
      value = String(numVal / 100);
    }
    setCalculos((prev) => [
      ...prev,
      { name: value, operator: false, id: value },
    ]);
    setSendOperations((prev) => [...prev, value]);
    setCustomValue("");
    setShowCustomInput(false);
  }

  function removeCalculoItem(index: number) {
    setCalculos((prev) => prev.filter((_: CalcItem, i: number) => i !== index));
    setSendOperations((prev) => prev.filter((_: number | string, i: number) => i !== index));
  }

  function isInFormula(id: number | string): boolean {
    return sendOperations.includes(id);
  }

  function handleCreateScenery() {
    if (!modelName.trim()) {
      toast.error("Name is required");
      return;
    }

    createScenery.mutate({
      nodeId,
      name: modelName,
      years: modelYears,
    });

    setShowForm(false);
    toast.success("Scenario created");
  }

  function handleToggleCreateForm() {
    setShowForm((prev) => {
      if (!prev) {
        setSelectedEscenary("#");
        setOldEscenaryId(undefined);
        setModelName("");
        setModelLocked(false);

        if (sceneries.length > 0) {
          const keys = Object.keys(sceneries[0].years);
          const years: Record<string, number> = {};
          keys.forEach((k) => {
            years[k] = unite;
          });
          setModelYears(years);
        }
        setChartKey((k) => k + 1);
      }
      return !prev;
    });
  }

  function handleChangeLocked() {
    const newLocked = !modelLocked;
    setModelLocked(newLocked);

    if (selectedEscenary !== "#") {
      const scen = sceneries[+selectedEscenary];
      if (scen?.id) {
        updateScenery.mutate({
          id: scen.id,
          years: modelYears,
          dynamicYears: scen.dynamicYears,
          status: newLocked ? 0 : 1,
        });
      }
    }
    setChartKey((k) => k + 1);
  }

  function handleApplyGrowth() {
    const decimalPercentage = percentageGrowth / 100;
    const years = { ...modelYears };
    let defaultValue = parseFloat(String(years[String(defaultYear)])) || 0;

    for (const year in years) {
      if (parseInt(year) > defaultYear) {
        years[year] = defaultValue * (1 + decimalPercentage);
        defaultValue = years[year];
      }
    }

    setModelYears(years);

    if (selectedEscenary !== "#") {
      setSceneries((prev) => {
        const copy = [...prev];
        copy[+selectedEscenary] = {
          ...copy[+selectedEscenary],
          years,
        };
        return copy;
      });
    }
    setChartKey((k) => k + 1);
  }

  function handleClose() {
    if (selectedEscenary !== "#") {
      const scen = sceneries[+selectedEscenary];
      if (scen?.id) {
        updateScenery.mutate({
          id: scen.id,
          years: modelYears,
          dynamicYears: scen.dynamicYears,
        });
      }
    }

    updateNodeMut.mutate({
      id: nodeId,
      defaultGrowthPercentage: percentageGrowth,
    });

    onOpenChange(false);
    if (onRefresh) onRefresh();
  }

  const yearKeys = Object.keys(modelYears).sort();

  const isLocked =
    modelLocked &&
    selectedEscenary !== "#" &&
    sceneries[+selectedEscenary]?.status === 0;

  return {
    // State
    loading,
    nodeName,
    sceneries,
    selectedEscenary,
    showForm,
    modelName,
    setModelName,
    modelYears,
    modelLocked,
    setModelLocked,
    percentageGrowth,
    setPercentageGrowth,
    chartKey,
    showMenuOperation,
    calculos,
    sendOperations,
    showCustomInput,
    setShowCustomInput,
    customValue,
    setCustomValue,
    variables,
    yearKeys,
    isLocked,

    // Handlers
    handleSelectChange,
    handleYearValueChange,
    handleTogglePopover,
    addVariable,
    addCalculo,
    addCustom,
    removeCalculoItem,
    isInFormula,
    handleCreateScenery,
    handleToggleCreateForm,
    handleChangeLocked,
    handleApplyGrowth,
    handleClose,
  };
}
