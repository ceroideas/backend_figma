"use client";

import { use, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc-client";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { evaluateExpression, createLogger } from "@ztris/shared";
import type { Formula } from "@ztris/shared";

const log = createLogger("web:scenario");
import { toast } from "sonner";
import { Save, Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function ScenarioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = parseInt(id);
  const router = useRouter();

  const [growthPct, setGrowthPct] = useState(10);
  const [selectedNodes, setSelectedNodes] = useState<number[]>([]);
  const [selectedScenery, setSelectedScenery] = useState(0);
  const [scenarioName, setScenarioName] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [nodeValues, setNodeValues] = useState<Map<number, number>>(new Map());
  const [isSaving, setIsSaving] = useState(false);
  const [showConstantsModal, setShowConstantsModal] = useState(false);
  const [constantsSearch, setConstantsSearch] = useState("");

  const { data: project } = trpc.project.getById.useQuery({ id: projectId });
  const createNoPropagation = trpc.scenery.createNoPropagation.useMutation();

  // Get constant/input nodes
  const inputNodes = useMemo(() => {
    if (!project?.nodes) return [];
    return project.nodes.filter((n) => n.type === "CONSTANT" && !n.hiddenNode);
  }, [project]);

  // Toggle node selection (max 2)
  const toggleNode = (nodeId: number) => {
    setSelectedNodes((prev) => {
      if (prev.includes(nodeId)) {
        return prev.filter((id) => id !== nodeId);
      }
      if (prev.length >= 2) {
        return [prev[1], nodeId];
      }
      return [...prev, nodeId];
    });
  };

  // Get base value for a node
  const getBaseValue = (nodeId: number): number => {
    if (!project) return 0;
    const node = project.nodes.find((n) => n.id === nodeId);
    if (!node) return 0;
    const sceneryNames = (project.sceneryNames as string[]) ?? [];
    const currentScenery = sceneryNames[selectedScenery] ?? sceneryNames[0];
    const year = project.defaultYear ?? project.yearFrom;
    const scenery = node.sceneries.find((s) => s.name === currentScenery);
    const years = (scenery?.years as Record<string, number>) ?? {};
    return years[String(year)] ?? 0;
  };

  // Update node value from slider or input
  const updateNodeValue = (nodeId: number, value: number) => {
    setNodeValues((prev) => {
      const next = new Map(prev);
      next.set(nodeId, value);
      return next;
    });
  };

  // Calculate sensitivity grid
  const grid = useMemo(() => {
    if (!project?.nodes || selectedNodes.length !== 2) return null;

    const sceneryNames = (project.sceneryNames as string[]) ?? [];
    const currentScenery = sceneryNames[selectedScenery] ?? sceneryNames[0];
    const year = project.defaultYear ?? project.yearFrom;

    const node0 = project.nodes.find((n) => n.id === selectedNodes[0]);
    const node1 = project.nodes.find((n) => n.id === selectedNodes[1]);
    if (!node0 || !node1) return null;

    const baseValue0 = getBaseValue(selectedNodes[0]);
    const baseValue1 = getBaseValue(selectedNodes[1]);

    // Use custom values if set, otherwise use base
    const customVal0 = nodeValues.get(selectedNodes[0]) ?? baseValue0;
    const customVal1 = nodeValues.get(selectedNodes[1]) ?? baseValue1;

    const decimalPct = growthPct / 100;

    // Generate 5 variations for each node: -2, -1, 0, +1, +2 * growth%
    const variations0: number[] = [];
    const variations1: number[] = [];
    const pctLabels: string[] = [];

    for (let i = -2; i <= 2; i++) {
      variations0.push(customVal0 + customVal0 * (decimalPct * i));
      variations1.push(customVal1 + customVal1 * (decimalPct * i));
      const pct = (decimalPct * i * 100).toFixed(0);
      pctLabels.push(i >= 0 ? `+${pct}%` : `${pct}%`);
    }

    // Find tier-0 node and evaluate formula
    const tier0 = project.nodes.find((n) => n.tier === 0 && n.type === "VARIABLE");
    if (!tier0?.formula) return null;

    const formula = tier0.formula as Formula;
    const results: number[][] = [];

    for (let i = 0; i < 5; i++) {
      const row: number[] = [];
      for (let j = 0; j < 5; j++) {
        const parts: string[] = [];
        for (const token of formula) {
          if (typeof token === "number") {
            if (token === node0.id) {
              parts.push(String(variations0[j]));
            } else if (token === node1.id) {
              parts.push(String(variations1[i]));
            } else {
              const otherNode = project.nodes.find((n) => n.id === token);
              if (otherNode) {
                const otherScenery = otherNode.sceneries.find(
                  (s) => s.name === currentScenery
                );
                const otherYears = (otherScenery?.years as Record<string, number>) ?? {};
                parts.push(String(otherYears[String(year)] ?? 0));
              } else {
                parts.push("0");
              }
            }
          } else {
            parts.push(String(token));
          }
        }
        const result = evaluateExpression(parts.join(""));
        row.push(result ?? 0);
      }
      results.push(row);
    }

    return {
      node0: { name: node0.name, variations: variations0 },
      node1: { name: node1.name, variations: variations1 },
      pctLabels,
      results,
    };
  }, [project, selectedNodes, selectedScenery, growthPct, nodeValues]);

  // Save scenario
  const handleSaveScenario = async () => {
    if (!project || !scenarioName.trim()) {
      toast.error("Please enter a scenario name");
      return;
    }
    if (selectedNodes.length === 0) {
      toast.error("Please select at least one variable");
      return;
    }

    setIsSaving(true);
    try {
      const sceneryNames = (project.sceneryNames as string[]) ?? [];
      const year = project.defaultYear ?? project.yearFrom;

      // Build scenery data for each selected node
      const data = selectedNodes.map((nodeId) => {
        const baseValue = getBaseValue(nodeId);
        const currentValue = nodeValues.get(nodeId) ?? baseValue;

        // Set all years to the same value
        const years: Record<string, number> = {};
        for (let y = project.yearFrom; y <= project.yearTo; y++) {
          years[String(y)] = currentValue;
        }

        return {
          nodeId,
          name: scenarioName.trim(),
          years,
        };
      });

      await createNoPropagation.mutateAsync({ data });
      toast.success("Scenario created");
      router.push(`/project/${projectId}/build`);
    } catch (err) {
      toast.error("Failed to create scenario");
      log.error("Failed to create scenario", err);
    } finally {
      setIsSaving(false);
    }
  };

  if (!project) {
    return <div className="flex items-center justify-center h-screen text-muted-foreground">Loading...</div>;
  }

  const sceneryNames = (project.sceneryNames as string[]) ?? [];

  return (
    <div className="flex flex-col h-screen">
      <Header title={`Scenario Analysis - ${project.name}`} showBack>
        <select
          value={selectedScenery}
          onChange={(e) => setSelectedScenery(Number(e.target.value))}
          className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
        >
          {sceneryNames.map((name, i) => (
            <option key={name} value={i}>{name}</option>
          ))}
        </select>
      </Header>

      <div className="flex-1 overflow-auto p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Node selection + scenario config */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Scenario name */}
              <div className="space-y-2">
                <Label>Scenario Name</Label>
                <Input
                  value={scenarioName}
                  onChange={(e) => setScenarioName(e.target.value)}
                  placeholder="Name for this scenario"
                />
              </div>

              <div className="space-y-2">
                <Label>Growth %</Label>
                <Input
                  type="number"
                  value={growthPct}
                  onChange={(e) => setGrowthPct(parseFloat(e.target.value) || 10)}
                />
              </div>

              <div className="space-y-2">
                <Label>Select 2 Variables</Label>
                {inputNodes.length < 2 && (
                  <div className="text-center py-6 text-muted-foreground">
                    <div className="text-3xl mb-2">🔄</div>
                    <p className="text-sm">
                      At least 2 constant nodes are required for scenario analysis. Add more nodes in the Build page.
                    </p>
                  </div>
                )}
                <div className="space-y-1 max-h-48 overflow-auto">
                  {inputNodes.map((node) => {
                    const isSelected = selectedNodes.includes(node.id);
                    const baseValue = getBaseValue(node.id);
                    const currentValue = nodeValues.get(node.id) ?? baseValue;
                    const maxValue = baseValue * 2;
                    const pctChange = baseValue !== 0
                      ? (((currentValue - baseValue) / baseValue) * 100).toFixed(1)
                      : "0.0";

                    return (
                      <div key={node.id}>
                        <label
                          className={cn(
                            "flex items-center gap-2 text-sm p-2 rounded cursor-pointer",
                            isSelected ? "bg-accent" : "hover:bg-accent/50"
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleNode(node.id)}
                            className="rounded"
                          />
                          <span className="flex-1 truncate">{node.name}</span>
                          {isSelected && (
                            <span className={cn(
                              "text-xs",
                              parseFloat(pctChange) >= 0 ? "text-green-600" : "text-red-600"
                            )}>
                              {parseFloat(pctChange) >= 0 ? "+" : ""}{pctChange}%
                            </span>
                          )}
                        </label>

                        {/* Slider + input for selected nodes */}
                        {isSelected && (
                          <div className="px-2 pb-2 space-y-1">
                            <input
                              type="range"
                              min={0}
                              max={maxValue || 1}
                              step={maxValue / 100 || 0.01}
                              value={currentValue}
                              onChange={(e) => updateNodeValue(node.id, parseFloat(e.target.value))}
                              className="w-full h-1.5 accent-primary"
                            />
                            <Input
                              type="number"
                              value={currentValue}
                              onChange={(e) => updateNodeValue(node.id, parseFloat(e.target.value) || 0)}
                              className="h-7 text-xs"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={() => setShowConstantsModal(true)}
              >
                <Info className="h-3 w-3 mr-1" />
                View constants
              </Button>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowPreview(!showPreview)}
                  disabled={selectedNodes.length !== 2}
                >
                  {showPreview ? "Hide Preview" : "Preview Impact"}
                </Button>
                <Button
                  onClick={handleSaveScenario}
                  disabled={isSaving || !scenarioName.trim() || selectedNodes.length === 0}
                >
                  <Save className="h-4 w-4 mr-1" />
                  {isSaving ? "Saving..." : "Save"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results grid */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Sensitivity Grid</CardTitle>
                {grid && (() => {
                  const tier0 = project?.nodes.find((n) => n.tier === 0);
                  if (!tier0) return null;
                  const centerVal = grid.results[2]?.[2] ?? 0;
                  return (
                    <p className="text-sm text-muted-foreground mt-1">
                      {tier0.name}: €{centerVal.toLocaleString("de-DE", { minimumFractionDigits: 2 })}
                    </p>
                  );
                })()}
              </CardHeader>
              <CardContent>
                {grid && (showPreview || selectedNodes.length === 2) ? (
                  <div className="overflow-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr>
                          <th className="py-2 px-3 text-left text-xs text-muted-foreground">
                            {grid.node1.name} ↓ / {grid.node0.name} →
                          </th>
                          {grid.node0.variations.map((v, i) => (
                            <th key={i} className="py-2 px-3 text-right text-xs">
                              <div className="tabular-nums">
                                {v.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                              </div>
                              <div className="text-muted-foreground">{grid.pctLabels[i]}</div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {grid.results.map((row, i) => (
                          <tr key={i} className="border-t">
                            <td className="py-2 px-3 text-xs font-medium">
                              <div className="tabular-nums">
                                {grid.node1.variations[i].toLocaleString("en-US", {
                                  maximumFractionDigits: 0,
                                })}
                              </div>
                              <div className="text-muted-foreground">{grid.pctLabels[i]}</div>
                            </td>
                            {row.map((val, j) => {
                              const isCenter = i === 2 && j === 2;
                              const centerVal = grid.results[2][2];
                              const diff = val - centerVal;

                              return (
                                <td
                                  key={j}
                                  className={cn(
                                    "py-2 px-3 text-right tabular-nums",
                                    isCenter && "font-bold bg-accent",
                                    !isCenter && diff > 0 && "text-green-600",
                                    !isCenter && diff < 0 && "text-red-600"
                                  )}
                                >
                                  {val.toLocaleString("en-US", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    Select exactly 2 variables to see the sensitivity grid
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={showConstantsModal} onOpenChange={setShowConstantsModal}>
        <DialogContent className="max-w-md max-h-[70vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Constants</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Search constants..."
            value={constantsSearch}
            onChange={(e) => setConstantsSearch(e.target.value)}
            className="mb-3"
          />
          <div className="space-y-2">
            {inputNodes
              .filter((n) =>
                constantsSearch
                  ? n.name.toLowerCase().includes(constantsSearch.toLowerCase())
                  : true
              )
              .map((node) => {
                const baseValue = getBaseValue(node.id);
                return (
                  <div key={node.id} className="flex items-center justify-between p-2 rounded border text-sm">
                    <span className="truncate mr-2">{node.name}</span>
                    <span className="tabular-nums font-medium shrink-0">
                      €{baseValue.toLocaleString("de-DE", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                );
              })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
