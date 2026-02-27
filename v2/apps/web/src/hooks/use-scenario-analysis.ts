"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc-client";
import { evaluateExpression, createLogger } from "@ztris/shared";
import type { Formula } from "@ztris/shared";
import { toast } from "sonner";

const log = createLogger("web:scenario");

interface UseScenarioAnalysisParams {
  projectId: string;
}

export function useScenarioAnalysis({ projectId }: UseScenarioAnalysisParams) {
  const router = useRouter();

  const [growthPct, setGrowthPct] = useState(10);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [selectedScenery, setSelectedScenery] = useState(0);
  const [scenarioName, setScenarioName] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [nodeValues, setNodeValues] = useState<Map<string, number>>(new Map());
  const [isSaving, setIsSaving] = useState(false);
  const [showConstantsModal, setShowConstantsModal] = useState(false);
  const [constantsSearch, setConstantsSearch] = useState("");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: project } = trpc.project.getById.useQuery({ id: projectId }) as { data: any };
  const createNoPropagation = trpc.scenery.createNoPropagation.useMutation();

  const inputNodes = useMemo(() => {
    if (!project?.nodes) return [];
    return project.nodes.filter((n: any) => n.type === "CONSTANT" && !n.hiddenNode);
  }, [project]);

  const sceneryNames = useMemo(
    () => (project?.sceneryNames as string[]) ?? [],
    [project]
  );

  const toggleNode = (nodeId: string) => {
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

  const getBaseValue = (nodeId: string): number => {
    if (!project) return 0;
    const node = project.nodes.find((n: any) => n.id === nodeId);
    if (!node) return 0;
    const currentScenery = sceneryNames[selectedScenery] ?? sceneryNames[0];
    const year = project.defaultYear ?? project.yearFrom;
    const scenery = node.sceneries.find((s: any) => s.name === currentScenery);
    const years = (scenery?.years as Record<string, number>) ?? {};
    return years[String(year)] ?? 0;
  };

  const updateNodeValue = (nodeId: string, value: number) => {
    setNodeValues((prev) => {
      const next = new Map(prev);
      next.set(nodeId, value);
      return next;
    });
  };

  const grid = useMemo(() => {
    if (!project?.nodes || selectedNodes.length !== 2) return null;

    const currentScenery = sceneryNames[selectedScenery] ?? sceneryNames[0];
    const year = project.defaultYear ?? project.yearFrom;

    const node0 = project.nodes.find((n: any) => n.id === selectedNodes[0]);
    const node1 = project.nodes.find((n: any) => n.id === selectedNodes[1]);
    if (!node0 || !node1) return null;

    const baseValue0 = getBaseValue(selectedNodes[0]);
    const baseValue1 = getBaseValue(selectedNodes[1]);

    const customVal0 = nodeValues.get(selectedNodes[0]) ?? baseValue0;
    const customVal1 = nodeValues.get(selectedNodes[1]) ?? baseValue1;

    const decimalPct = growthPct / 100;

    const variations0: number[] = [];
    const variations1: number[] = [];
    const pctLabels: string[] = [];

    for (let i = -2; i <= 2; i++) {
      variations0.push(customVal0 + customVal0 * (decimalPct * i));
      variations1.push(customVal1 + customVal1 * (decimalPct * i));
      const pct = (decimalPct * i * 100).toFixed(0);
      pctLabels.push(i >= 0 ? `+${pct}%` : `${pct}%`);
    }

    const tier0 = project.nodes.find((n: any) => n.tier === 0 && n.type === "VARIABLE");
    if (!tier0?.formula) return null;

    const formula = tier0.formula as Formula;
    const results: number[][] = [];

    for (let i = 0; i < 5; i++) {
      const row: number[] = [];
      for (let j = 0; j < 5; j++) {
        const parts: string[] = [];
        for (const token of formula) {
          if (typeof token === "string" && project.nodes.some((n: any) => n.id === token)) {
            if (token === node0.id) {
              parts.push(String(variations0[j]));
            } else if (token === node1.id) {
              parts.push(String(variations1[i]));
            } else {
              const otherNode = project.nodes.find((n: any) => n.id === token);
              if (otherNode) {
                const otherScenery = otherNode.sceneries.find(
                  (s: any) => s.name === currentScenery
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
      const data = selectedNodes.map((nodeId) => {
        const baseValue = getBaseValue(nodeId);
        const currentValue = nodeValues.get(nodeId) ?? baseValue;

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

  return {
    project,
    sceneryNames,
    inputNodes,
    grid,
    growthPct,
    setGrowthPct,
    selectedNodes,
    toggleNode,
    selectedScenery,
    setSelectedScenery,
    scenarioName,
    setScenarioName,
    showPreview,
    setShowPreview,
    nodeValues,
    updateNodeValue,
    isSaving,
    showConstantsModal,
    setShowConstantsModal,
    constantsSearch,
    setConstantsSearch,
    getBaseValue,
    handleSaveScenario,
  };
}
