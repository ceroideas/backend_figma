"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { trpc } from "@/lib/trpc-client";
import {
  typedNodes,
  toProjectData,
  buildNodeMap,
  getNodeValue,
  calculateTier0WithOverride,
  calculateDeepNodeImpact,
  classifyFormulaOperators,
  calculateMultiplyImpacts,
  calculateDivideImpacts,
} from "@ztris/shared";
import type { NodeImpact, NodeWithSceneries, Formula } from "@ztris/shared";
import { isNodeRef } from "@ztris/shared";

/* ── Types ── */

export interface SubsystemInfo {
  id: string;
  name: string;
  color: string;
  coreNodeId?: string;
  coreNodeName?: string;
}

export interface EnrichedImpact extends NodeImpact {
  description?: string;
  subsystemId?: string;
  subsystemName?: string;
  subsystemColor?: string;
  formulaHuman?: string;
}

export interface Tier0YearValue {
  year: number;
  value: number;
}

export interface SceneryOverviewData {
  sceneryName: string;
  sceneryIndex: number;
  years: Tier0YearValue[];
}

interface UseScenarioOverviewParams {
  slug: string;
}

interface UseCompareAnalysisParams {
  slug?: string;
  projectId?: string;
  sceneryA: number;
  yearA: string;
  sceneryB: number;
  yearB: string;
  enabled?: boolean;
}

/* ── Hook 1: Scenario Overview ── */

export function useScenarioOverview({ slug }: UseScenarioOverviewParams) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: project } = trpc.project.getBySlug.useQuery({ slug }) as { data: any };

  const overviewData = useMemo((): SceneryOverviewData[] => {
    if (!project?.nodes) return [];

    const projectData = toProjectData(project);
    const sceneryNames = projectData.sceneryNames;
    if (!sceneryNames.length) return [];

    const allNodes = typedNodes(project.nodes);
    const nodeMap = buildNodeMap(allNodes);
    const tier0 = allNodes.find((n) => n.tier === 0);
    if (!tier0) return [];

    const years: number[] = [];
    for (let y = project.yearFrom; y <= project.yearTo; y++) years.push(y);

    return sceneryNames.map((sceneryName, sceneryIndex) => ({
      sceneryName,
      sceneryIndex,
      years: years.map((y) => ({
        year: y,
        value: getNodeValue(tier0, sceneryName, String(y), nodeMap, projectData),
      })),
    }));
  }, [project]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tier0Node = project?.nodes?.find((n: any) => n.tier === 0);
  const tier0Name = tier0Node?.description || tier0Node?.name || "Total";

  return {
    project,
    overviewData,
    tier0Name,
  };
}

/* ── Hook 2: Compare Analysis (cross-scenario) ── */

export function useCompareAnalysis({
  slug,
  projectId,
  sceneryA,
  yearA,
  sceneryB,
  yearB,
  enabled = true,
}: UseCompareAnalysisParams) {
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedNodeIds, setSelectedNodeIds] = useState<Set<string> | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: projectBySlug } = trpc.project.getBySlug.useQuery(
    { slug: slug! },
    { enabled: !!slug }
  ) as { data: any };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: projectById } = trpc.project.getById.useQuery(
    { id: projectId! },
    { enabled: !!projectId && !slug }
  ) as { data: any };
  const project = projectBySlug ?? projectById;

  const { impacts, tier0Value, tier0Value2, sceneryNameA, sceneryNameB } = useMemo(() => {
    const empty = {
      impacts: [] as NodeImpact[],
      tier0Value: 0,
      tier0Value2: 0,
      sceneryNameA: "",
      sceneryNameB: "",
    };
    if (!enabled || !project?.nodes) return empty;

    const projectData = toProjectData(project);
    const sceneryNames = projectData.sceneryNames;
    const sNameA = sceneryNames[sceneryA] ?? sceneryNames[0];
    const sNameB = sceneryNames[sceneryB] ?? sceneryNames[0];
    if (!sNameA || !sNameB) return empty;

    const allNodes = typedNodes(project.nodes);
    const nodeMap = buildNodeMap(allNodes);
    const tier0 = allNodes.find((n) => n.tier === 0);
    if (!tier0) return empty;

    // Include ALL non-tier-0, non-hidden nodes (not just direct children)
    const allChildNodes = allNodes
      .filter((n) => n.id !== tier0.id && !n.hiddenNode)
      .filter((n) => selectedNodeIds === null || selectedNodeIds.has(n.id));

    const tier0Val1 = getNodeValue(tier0, sNameA, yearA, nodeMap, projectData);
    const tier0Val2 = getNodeValue(tier0, sNameB, yearB, nodeMap, projectData);

    const variableData = allChildNodes.map((node, i) => ({
      nodeId: node.id,
      name: node.name,
      letter: String.fromCharCode(65 + i),
      oldValue: getNodeValue(node, sNameA, yearA, nodeMap, projectData),
      newValue: getNodeValue(node, sNameB, yearB, nodeMap, projectData),
      tier: node.tier,
    }));

    // Use OAT (one-at-a-time) deep perturbation for all nodes at any tier
    const totalDiff = tier0Val2 - tier0Val1;
    const results: NodeImpact[] = variableData.map((v) => {
      const tier0WithNewValue = calculateDeepNodeImpact(
        tier0, v.nodeId, v.newValue, sNameA, yearA, nodeMap, projectData
      );
      const impact = tier0WithNewValue - tier0Val1;
      const pct = totalDiff !== 0 ? (impact / totalDiff) * 100 : 0;
      return { ...v, impact, percentage: pct };
    });

    results.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

    return {
      impacts: results,
      tier0Value: tier0Val1,
      tier0Value2: tier0Val2,
      sceneryNameA: sNameA,
      sceneryNameB: sNameB,
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, project, sceneryA, yearA, sceneryB, yearB, selectedNodeIds]);

  // Build enriched impacts with subsystem info + formula summary
  const { enrichedImpacts, subsystems } = useMemo(() => {
    if (!project?.nodes || impacts.length === 0) {
      return { enrichedImpacts: [] as EnrichedImpact[], subsystems: [] as SubsystemInfo[] };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nodeById = new Map<string, any>();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const n of project.nodes) nodeById.set(n.id, n);

    // Build human-readable formula
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const humanFormula = (node: any): string | undefined => {
      const formula = node.formula as string[] | null;
      if (!formula || formula.length === 0) return undefined;
      return formula
        .map((token: string) => {
          if (isNodeRef(token)) {
            const ref = nodeById.get(token);
            return ref?.name ?? "?";
          }
          return token;
        })
        .join(" ");
    };

    const enriched: EnrichedImpact[] = impacts.map((imp) => {
      const node = nodeById.get(imp.nodeId);
      return {
        ...imp,
        description: node?.description || undefined,
        subsystemId: node?.subsystem?.id,
        subsystemName: node?.subsystem?.name,
        subsystemColor: node?.subsystem?.color,
        formulaHuman: node ? humanFormula(node) : undefined,
      };
    });

    // Build subsystem list from project.subsystems
    const subs: SubsystemInfo[] = (project.subsystems ?? []).map(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (s: any) => ({
        id: s.id,
        name: s.name,
        color: s.color,
        coreNodeId: s.coreNode?.id,
        coreNodeName: s.coreNode?.name,
      })
    );

    return { enrichedImpacts: enriched, subsystems: subs };
  }, [project, impacts]);

  const modalItems = useMemo(() => {
    if (!project?.nodes) return [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tier0 = project.nodes.find((n: any) => n.tier === 0);
    if (!tier0) return [];

    return project.nodes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((n: any) => n.id !== tier0.id && !n.hiddenNode)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((node: any) => ({
        nodeId: node.id,
        name: node.name,
        value: impacts.find((i: NodeImpact) => i.nodeId === node.id)?.impact ?? 0,
        isActive: selectedNodeIds === null || selectedNodeIds.has(node.id),
        tier: node.tier,
      }));
  }, [project, impacts, selectedNodeIds]);

  // Waterfall data
  const waterfallData = useMemo(() => {
    if (!enabled || !project?.nodes || impacts.length === 0) return null;

    const projectData = toProjectData(project);
    const sceneryNames = projectData.sceneryNames;
    const sNameA = sceneryNames[sceneryA] ?? sceneryNames[0];
    if (!sNameA) return null;

    const allNodes = typedNodes(project.nodes);
    const tier0 = allNodes.find((n) => n.tier === 0);
    if (!tier0) return null;

    const tier0Label = tier0.description || tier0.name;

    const labels: string[] = [];
    const values: number[] = [];
    const measures: string[] = [];

    // Starting value
    labels.push(`${tier0Label} ${yearA}`);
    values.push(tier0Value);
    measures.push("absolute");

    // Child node impacts
    for (const imp of impacts) {
      labels.push(imp.name);
      values.push(imp.impact);
      measures.push("");
    }

    // Check if impacts sum to total difference
    const sumImpacts = impacts.reduce((a, b) => a + b.impact, 0);
    const expectedDiff = tier0Value2 - tier0Value;
    if (Math.abs(sumImpacts - expectedDiff) > 0.01) {
      labels.push("Other");
      values.push(expectedDiff - sumImpacts);
      measures.push("");
    }

    // Ending value
    labels.push(`${tier0Label} ${yearB}`);
    values.push(tier0Value2);
    measures.push("total");

    return { labels, values, measures };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, project, sceneryA, yearA, yearB, impacts, tier0Value, tier0Value2]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tier0Node = project?.nodes?.find((n: any) => n.tier === 0);
  const tier0Name = tier0Node?.description || tier0Node?.name || "Total";

  return {
    project,
    impacts,
    enrichedImpacts,
    subsystems,
    tier0Value,
    tier0Value2,
    sceneryNameA,
    sceneryNameB,
    tier0Name,
    waterfallData,
    modalItems,
    showInfoModal,
    setShowInfoModal,
    selectedNodeIds,
    setSelectedNodeIds,
    enabled,
  };
}

/* ── Legacy hook (kept for backwards compat if needed) ── */

interface UseImpactAnalysisParams {
  projectId: string;
}

export function useImpactAnalysis({ projectId }: UseImpactAnalysisParams) {
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [selectedScenery, setSelectedScenery] = useState(0);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedNodeIds, setSelectedNodeIds] = useState<Set<string> | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: project } = trpc.project.getById.useQuery({ id: projectId }) as { data: any };

  // Auto-select first and last year when project loads
  useEffect(() => {
    if (project?.yearFrom != null && project?.yearTo != null && selectedYears.length === 0) {
      if (project.yearFrom !== project.yearTo) {
        setSelectedYears([project.yearFrom, project.yearTo]);
      }
    }
  }, [project?.yearFrom, project?.yearTo, selectedYears.length]);

  const toggleYear = useCallback((year: number) => {
    setSelectedYears((prev) => {
      if (prev.includes(year)) return prev.filter((y) => y !== year);
      if (prev.length >= 2) return [prev[1], year];
      return [...prev, year];
    });
  }, []);

  // Compute tier-0 values across ALL years (for overview chart)
  const tier0AllYears = useMemo((): Tier0YearValue[] => {
    if (!project?.nodes) return [];

    const projectData = toProjectData(project);
    const sceneryNames = projectData.sceneryNames;
    const currentScenery = sceneryNames[selectedScenery] ?? sceneryNames[0];
    if (!currentScenery) return [];

    const allNodes = typedNodes(project.nodes);
    const nodeMap = buildNodeMap(allNodes);
    const tier0 = allNodes.find((n) => n.tier === 0);
    if (!tier0) return [];

    const years: number[] = [];
    for (let y = project.yearFrom; y <= project.yearTo; y++) years.push(y);

    return years.map((y) => ({
      year: y,
      value: getNodeValue(tier0, currentScenery, String(y), nodeMap, projectData),
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project, selectedScenery]);

  const { impacts, tier0Value, tier0Value2, childNodes } = useMemo(() => {
    const empty = { impacts: [] as NodeImpact[], tier0Value: 0, tier0Value2: 0, childNodes: [] as NodeWithSceneries[] };
    if (!project?.nodes || selectedYears.length !== 2) return empty;

    const projectData = toProjectData(project);
    const sceneryNames = projectData.sceneryNames;
    const currentScenery = sceneryNames[selectedScenery] ?? sceneryNames[0];
    if (!currentScenery) return empty;

    const year1 = String(Math.min(...selectedYears));
    const year2 = String(Math.max(...selectedYears));

    const allNodes = typedNodes(project.nodes);
    const nodeMap = buildNodeMap(allNodes);

    const tier0 = allNodes.find((n) => n.tier === 0);
    if (!tier0) return empty;

    // Include ALL non-tier-0, non-hidden nodes (not just direct children)
    const children = allNodes
      .filter((n) => n.id !== tier0.id && !n.hiddenNode)
      .filter((n) => selectedNodeIds === null || selectedNodeIds.has(n.id));

    const tier0Val1 = getNodeValue(tier0, currentScenery, year1, nodeMap, projectData);
    const tier0Val2 = getNodeValue(tier0, currentScenery, year2, nodeMap, projectData);

    const variableData = children.map((node, i) => ({
      nodeId: node.id,
      name: node.name,
      letter: String.fromCharCode(65 + i),
      oldValue: getNodeValue(node, currentScenery, year1, nodeMap, projectData),
      newValue: getNodeValue(node, currentScenery, year2, nodeMap, projectData),
      tier: node.tier,
    }));

    // Use OAT (one-at-a-time) deep perturbation for all nodes at any tier
    const totalDiff = tier0Val2 - tier0Val1;
    const results: NodeImpact[] = variableData.map((v) => {
      const tier0WithNewValue = calculateDeepNodeImpact(
        tier0, v.nodeId, v.newValue, currentScenery, year1, nodeMap, projectData
      );
      const impact = tier0WithNewValue - tier0Val1;
      const pct = totalDiff !== 0 ? (impact / totalDiff) * 100 : 0;
      return { ...v, impact, percentage: pct };
    });

    results.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

    return {
      impacts: results,
      tier0Value: tier0Val1,
      tier0Value2: tier0Val2,
      childNodes: children,
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project, selectedYears, selectedScenery, selectedNodeIds]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const modalItems = useMemo(() => {
    if (!project?.nodes) return [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tier0 = project.nodes.find((n: any) => n.tier === 0);
    if (!tier0) return [];

    return project.nodes
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((n: any) => n.id !== tier0.id && !n.hiddenNode)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((node: any) => ({
        nodeId: node.id,
        name: node.name,
        value: impacts.find((i) => i.nodeId === node.id)?.impact ?? 0,
        isActive: selectedNodeIds === null || selectedNodeIds.has(node.id),
        tier: node.tier,
      }));
  }, [project, impacts, selectedNodeIds]);

  // Waterfall chart data (inline)
  const waterfallData = useMemo(() => {
    if (!project?.nodes || selectedYears.length !== 2 || impacts.length === 0) return null;

    const projectData = toProjectData(project);
    const sceneryNames = projectData.sceneryNames;
    const currentScenery = sceneryNames[selectedScenery] ?? sceneryNames[0];
    if (!currentScenery) return null;

    const allNodes = typedNodes(project.nodes);
    const nodeMap = buildNodeMap(allNodes);
    const tier0 = allNodes.find((n) => n.tier === 0);
    if (!tier0) return null;

    const y1 = Math.min(...selectedYears);
    const y2 = Math.max(...selectedYears);

    const labels: string[] = [];
    const values: number[] = [];
    const measures: string[] = [];

    // Starting value
    labels.push(`${tier0.description || tier0.name} ${y1}`);
    values.push(tier0Value);
    measures.push("absolute");

    // Child node impacts (use filtered impacts)
    for (const imp of impacts) {
      labels.push(imp.name);
      values.push(imp.impact);
      measures.push("");
    }

    // Check if impacts sum to total difference
    const sumImpacts = impacts.reduce((a, b) => a + b.impact, 0);
    const expectedDiff = tier0Value2 - tier0Value;
    if (Math.abs(sumImpacts - expectedDiff) > 0.01) {
      labels.push("Other");
      values.push(expectedDiff - sumImpacts);
      measures.push("");
    }

    // Ending value
    labels.push(`${tier0.description || tier0.name} ${y2}`);
    values.push(tier0Value2);
    measures.push("total");

    return { labels, values, measures };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project, selectedYears, selectedScenery, impacts, tier0Value, tier0Value2]);

  const maxBarHeight = 160;
  const maxAbsImpact = Math.max(...impacts.map((i) => Math.abs(i.impact)), 1);

  const calculateBarHeight = (value: number): number => {
    const normalized = (Math.abs(value) / maxAbsImpact) * maxBarHeight;
    return Math.max(normalized, 7);
  };

  return {
    // State
    selectedYears,
    selectedScenery,
    setSelectedScenery,
    hoveredBar,
    setHoveredBar,
    showInfoModal,
    setShowInfoModal,
    selectedNodeIds,
    setSelectedNodeIds,
    project,

    // Derived
    impacts,
    tier0Value,
    tier0Value2,
    tier0AllYears,
    childNodes,
    modalItems,
    waterfallData,

    // Handlers
    toggleYear,
    calculateBarHeight,
  };
}
