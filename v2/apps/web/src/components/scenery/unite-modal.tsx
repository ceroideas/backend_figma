"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { trpc } from "@/lib/trpc-client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Database, X, Plus, Minus, Divide, Equal, Info } from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import dragData from "chartjs-plugin-dragdata";
import { OPERATOR_LABELS } from "@ztris/shared";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
  dragData
);

/**
 *
 * Key features:
 * 1. Scenario selector dropdown
 * 2. Name editing for scenario
 * 3. Year value inputs (all years) with % handling
 * 5. Dynamic year formula builder (clicking year label opens formula popover)
 * 6. Block/Lock checkbox
 * 7. Create new scenario form
 * 8. Default growth percentage + Apply
 * 9. On close: saves scenery data back to server
 */

interface CalcItem {
  name: string;
  operator: boolean;
  id?: number | string;
  img?: string;
}

interface DynamicYear {
  year: number;
  formula: Array<{
    formula: (number | string)[];
    showFormula?: CalcItem[];
  }>;
}

interface SceneryData {
  id?: number;
  name: string;
  years: Record<string, number>;
  dynamicYears?: DynamicYear[] | null;
  status: number;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodeId: number;
  projectId: number;
  defaultYear: number;
  onRefresh?: () => void;
}

export function UniteModal({
  open,
  onOpenChange,
  nodeId,
  projectId,
  defaultYear,
  onRefresh,
}: Props) {
  const utils = trpc.useUtils();

  // --- State ---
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
  const [selectedDynamicYear, setSelectedDynamicYear] = useState<number | null>(
    null
  );
  const [calculos, setCalculos] = useState<CalcItem[]>([]);
  const [sendOperations, setSendOperations] = useState<(number | string)[]>([]);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customValue, setCustomValue] = useState("");

  const [variables, setVariables] = useState<
    Array<{ name: string; id: number }>
  >([]);

  const [oldEscenaryId, setOldEscenaryId] = useState<number | undefined>(
    undefined
  );

  // --- tRPC queries/mutations ---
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
      // Refresh node data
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
        { name: "Default growth node", id: 1 },
        { name: "Default growth model", id: 2 },
        { name: "Default year value", id: 3 },
      ]);
    }
  }, [open, nodeQuery.data]);

  // --- Reset on close ---
  useEffect(() => {
    if (!open) {
      setSelectedEscenary("#");
      setShowForm(false);
      setModelName("");
      setModelYears({});
      setModelLocked(false);
      setOldEscenaryId(undefined);
      setShowMenuOperation(false);
      setCalcusos([]);
      setSendOperations([]);
    }
  }, [open]);

  function setCalcusos(items: CalcItem[]) {
    setCalculos(items);
  }

  function handleSelectChange(value: string) {
    if (
      oldEscenaryId &&
      selectedEscenary !== "#" &&
      sceneries[+selectedEscenary]
    ) {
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
        setCalcusos(dy.formula[0].showFormula ?? []);
      } else {
        setCalcusos([]);
        setSendOperations([]);
      }
    }

    const prevYear = +year - 1;
    if (prevYear !== defaultYear) {
      setVariables((prev) => {
        const filtered = prev.filter((v) => v.id !== 4);
        return [...filtered, { name: `node ${prevYear} value`, id: 4 }];
      });
    } else {
      setVariables((prev) => prev.filter((v) => v.id !== 4));
    }
  }

  function addVariable(variable: { id: number; name: string }) {
    const newCalculos = [
      ...calculos,
      { name: variable.name, operator: false, id: variable.id },
    ];
    const newOps = [...sendOperations, variable.id];
    setCalcusos(newCalculos);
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

  const [initialYears, setInitialYears] = useState<Record<string, number>>({});

  // Store initial years when a scenery is selected
  useEffect(() => {
    if (selectedEscenary !== "#" && Object.keys(modelYears).length > 0) {
      setInitialYears({ ...modelYears });
    }
  }, [selectedEscenary]);

  function hasUnsavedChanges(): boolean {
    if (selectedEscenary === "#") return false;
    return JSON.stringify(modelYears) !== JSON.stringify(initialYears);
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

  if (!open) return null;

  // --- Chart data ---
  const yearKeys = Object.keys(modelYears).sort();
  const chartValues = yearKeys.map((k) => modelYears[k] || 0);
  const maxValue = Math.max(...chartValues, 1);
  const yMax = maxValue * 1.2 < 100 ? 100 : maxValue * 1.2;

  const chartData = {
    labels: yearKeys,
    datasets: [
      {
        label: "#",
        data: chartValues,
        fill: true,
        tension: chartValues.length > 1 ? 0.4 : 0,
        borderWidth: chartValues.length > 1 ? 1 : 0,
        borderColor: chartValues.length > 1 ? "#36a2eb" : "transparent",
        pointRadius: chartValues.length === 1 ? 10 : 5,
        pointHitRadius: 25,
        backgroundColor: "rgba(54, 162, 235, 0.2)",
      },
    ],
  };

  const isLocked =
    modelLocked &&
    selectedEscenary !== "#" &&
    sceneries[+selectedEscenary]?.status === 0;

  const handleDragEnd = useCallback(
    (_e: unknown, _datasetIndex: number, index: number, value: number) => {
      const year = yearKeys[index];
      if (!year) return;
      handleYearValueChange(year, String(value));
    },
    [yearKeys]
  );

  const chartOptions = {
    animation: false as const,
    scales: {
      y: {
        min: 0,
        max: yMax,
        ticks: {
          callback: function (value: any) {
            return Number(value).toLocaleString("de-DE");
          },
        },
      },
    },
    plugins: {
      legend: { display: false },
      dragData: !isLocked && !modelLocked,
    },
    onHover: (event: any) => {
      if (event?.native?.target) {
        event.native.target.style.cursor = modelLocked ? "default" : "grab";
      }
    },
    ...((!isLocked && !modelLocked) ? {
      onDragStart: (_e: any, _el: any, _ds: any, _i: any) => {
        // could set cursor to grabbing
      },
      onDragEnd: handleDragEnd,
    } : {}),
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="space-y-2">
            <DialogTitle
              className="text-xl font-bold"
              style={{ color: "#000f55" }}
            >
              {nodeName}
            </DialogTitle>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label
                  className="block text-sm font-semibold mb-1"
                  style={{ color: "#000f55" }}
                >
                  Select a scenario
                </label>
                <select
                  value={selectedEscenary}
                  onChange={(e) => handleSelectChange(e.target.value)}
                  disabled={showForm}
                  className="w-full h-9 rounded-md border px-3 text-sm"
                  style={{ color: "#000f55" }}
                >
                  <option value="#">Select a scenario</option>
                  {sceneries.map((s, i) => (
                    <option key={i} value={String(i)}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleToggleCreateForm}
                className="mt-6 w-8 h-8 rounded-full bg-[#000f55] text-white flex items-center justify-center hover:bg-[#000f55]/80"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </DialogHeader>

        {loading && (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        )}

        {isLocked && (
          <div
            className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm"
            style={{ backgroundColor: "#EFFBFD", color: "#147D8F" }}
          >
            <Info className="h-4 w-4 flex-shrink-0" />
            The scenario you are using is fixed and cannot be edited.
          </div>
        )}

        {showForm && (
          <div className="ml-[5%] space-y-4">
            <div style={{ width: "40%" }}>
              <Label className="text-sm" style={{ color: "#000f55" }}>
                Name
              </Label>
              <Input
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                disabled={modelLocked}
                className="mt-1"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {yearKeys.map((yearKey) => (
                <div key={yearKey} className="space-y-1">
                  <label
                    className="text-sm font-semibold"
                    style={{ color: "#000f55" }}
                  >
                    {yearKey}
                  </label>
                  <input
                    type="text"
                    value={modelYears[yearKey] ?? 0}
                    onChange={(e) =>
                      handleYearValueChange(yearKey, e.target.value)
                    }
                    disabled={modelLocked}
                    onKeyDown={(e) => {
                      if (
                        !/[0-9%.]/.test(e.key) &&
                        e.key !== "Backspace" &&
                        e.key !== "Tab"
                      ) {
                        e.preventDefault();
                      }
                    }}
                    className="w-[111px] h-9 rounded-md border px-2 text-sm"
                    style={{
                      backgroundColor: "rgba(246, 243, 249, 1)",
                      color: "#000f55",
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="locked-create"
                checked={modelLocked}
                onChange={() => setModelLocked(!modelLocked)}
                className="rounded"
              />
              <label htmlFor="locked-create" className="text-sm">
                Block
              </label>
            </div>
            <button
              type="button"
              onClick={handleCreateScenery}
              className="rounded-full px-6 py-2 text-sm font-semibold"
              style={{
                backgroundColor: "#000f55",
                color: "white",
              }}
            >
              Create
            </button>
          </div>
        )}

        {!showForm && selectedEscenary !== "#" && (
          <div className="ml-[5%] space-y-4">
            <div style={{ width: "40%" }}>
              <Label className="text-sm" style={{ color: "#000f55" }}>
                Name
              </Label>
              <Input
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                disabled={modelLocked}
                className="mt-1"
                style={{ color: "#000f55" }}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {yearKeys.map((yearKey, i) => (
                <div
                  key={yearKey}
                  className="space-y-1"
                  style={{ width: "111px" }}
                >
                  <label
                    className="text-sm font-bold cursor-pointer"
                    style={{
                      color: "#000f55",
                      fontSize: "14px",
                      lineHeight: "20px",
                    }}
                    onClick={() => handleTogglePopover(yearKey)}
                  >
                    {yearKey}
                  </label>
                  <input
                    type="text"
                    value={modelYears[yearKey] ?? 0}
                    onChange={(e) =>
                      handleYearValueChange(yearKey, e.target.value)
                    }
                    disabled={
                      modelLocked && yearKey !== String(new Date().getFullYear())
                    }
                    title={String(modelYears[yearKey])}
                    onKeyDown={(e) => {
                      if (
                        !/[0-9%.]/.test(e.key) &&
                        e.key !== "Backspace" &&
                        e.key !== "Tab"
                      ) {
                        e.preventDefault();
                      }
                    }}
                    className="w-full h-9 rounded-md border px-2 text-sm"
                    style={{
                      backgroundColor: "rgba(246, 243, 249, 1)",
                      color: "#000f55",
                    }}
                  />
                </div>
              ))}
            </div>

            {showMenuOperation && (
              <div className="border rounded-xl p-4 bg-white shadow-lg space-y-4 max-w-[400px]">
                <div>
                  <p className="text-sm font-medium mb-2">Add variable</p>
                  <div className="flex flex-wrap gap-1">
                    {variables.map((v) => (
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
                  <p className="text-sm font-medium mb-2">Add operators</p>
                  <div className="flex flex-wrap gap-1">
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
                    {Object.entries(OPERATOR_LABELS).map(([op, label]) => {
                      let icon = null;
                      if (op === "+") icon = <Plus className="h-3 w-3" />;
                      else if (op === "-") icon = <Minus className="h-3 w-3" />;
                      else if (op === "*") icon = <X className="h-3 w-3" />;
                      else if (op === "/") icon = <Divide className="h-3 w-3" />;
                      else if (op === "=") icon = <Equal className="h-3 w-3" />;
                      return (
                        <button
                          key={op}
                          type="button"
                          onClick={() => addCalculo(op)}
                          className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-xs bg-gray-50 border border-gray-200 hover:bg-gray-100 font-mono"
                          title={op}
                        >
                          {icon || label}
                          {icon && <span className="text-[10px]">{label}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Calculation</p>
                  <div className="flex flex-wrap gap-1 p-2 border rounded-lg bg-gray-50 min-h-[40px]">
                    {calculos.map((item, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => removeCalculoItem(i)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs cursor-pointer transition-colors hover:bg-red-50 hover:border-red-200 hover:scale-105 ${
                          item.operator
                            ? "bg-blue-50 border border-blue-200 text-blue-700 font-mono"
                            : "bg-purple-50 border border-purple-200 text-purple-700"
                        }`}
                      >
                        {!item.operator && <Database className="h-3 w-3" />}
                        {item.name}
                        <X className="h-3 w-3 ml-1 opacity-50" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="locked-edit"
                checked={modelLocked}
                onChange={handleChangeLocked}
              />
              <label htmlFor="locked-edit" className="text-sm">
                Block
              </label>
            </div>
          </div>
        )}

        {(selectedEscenary !== "#" || showForm) && yearKeys.length > 0 && (
          <div className="px-4">
            <Line key={chartKey} data={chartData} options={chartOptions} />
          </div>
        )}

        <div className="flex items-center gap-4 px-5 py-2">
          <label
            className="text-sm font-bold whitespace-nowrap"
            style={{ color: "#000f55" }}
          >
            Default growth
          </label>
          <input
            type="number"
            value={percentageGrowth}
            onChange={(e) => setPercentageGrowth(parseFloat(e.target.value) || 0)}
            className="w-20 h-9 rounded-md border px-2 text-sm"
            style={{
              backgroundColor: "rgba(246, 243, 249, 1)",
              color: "#000f55",
            }}
          />
          <button
            type="button"
            onClick={handleApplyGrowth}
            className="rounded-full px-4 py-2 text-sm font-semibold border"
            style={{
              color: "#000f55",
              borderColor: "#000f55",
            }}
          >
            Apply
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
