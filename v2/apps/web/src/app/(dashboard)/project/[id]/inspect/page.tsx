"use client";

import { use, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc-client";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InformationModal } from "@/components/shared/information-modal";
import { cn } from "@/lib/utils";
import {
  evaluateExpression,
  buildNodeMap,
  resolveFormulaValue,
  resolveDynamicYears,
  typedNodes,
  toProjectData,
} from "@ztris/shared";
import type { NodeWithSceneries, ProjectData, Formula } from "@ztris/shared";
import { Settings } from "lucide-react";
import Link from "next/link";

interface NodeImpact {
  nodeId: number;
  name: string;
  letter: string;
  oldValue: number;
  newValue: number;
  impact: number;
  tier: number;
  percentage: number;
}

function getNodeValue(
  node: NodeWithSceneries,
  sceneryName: string,
  year: string,
  nodeMap: Map<number, NodeWithSceneries>,
  project: ProjectData
): number {
  if (node.type === "CONSTANT") {
    const scenery = node.sceneries.find((s) => s.name === sceneryName);
    if (!scenery) return 0;
    const resolved = resolveDynamicYears(scenery.years, scenery.dynamicYears, node, project);
    return resolved[year] ?? 0;
  } else {
    // VARIABLE node — evaluate formula recursively
    if (!node.formula || node.formula.length === 0) return 0;
    const val = resolveFormulaValue(
      node.formula as Formula,
      sceneryName,
      year,
      nodeMap,
      project
    );
    return val ?? 0;
  }
}

/**
 * Recursively calculate the tier-0 result with one child node's value overridden.
 */
function calculateTier0WithOverride(
  tier0: NodeWithSceneries,
  overrideNodeId: number,
  overrideValue: number,
  sceneryName: string,
  year: string,
  nodeMap: Map<number, NodeWithSceneries>,
  project: ProjectData
): number {
  if (!tier0.formula || tier0.formula.length === 0) return 0;

  const parts: string[] = [];
  for (const token of tier0.formula as Formula) {
    if (typeof token === "number") {
      if (token === overrideNodeId) {
        parts.push(String(overrideValue));
      } else {
        const refNode = nodeMap.get(token);
        if (!refNode) {
          parts.push("0");
          continue;
        }
        // Get normal value for this node
        const val = getNodeValue(refNode, sceneryName, year, nodeMap, project);
        parts.push(String(val));
      }
    } else {
      parts.push(String(token));
    }
  }

  return evaluateExpression(parts.join("")) ?? 0;
}

/**
 * Returns the type of operators in the formula for determining impact calculation method.
 */
function classifyFormulaOperators(formula: Formula): "sum-only" | "subtract-only" | "multiply" | "divide" | "mixed" {
  const operators: string[] = [];
  for (const token of formula) {
    if (typeof token === "string" && ["+", "-", "*", "/"].includes(token)) {
      operators.push(token);
    }
  }
  if (operators.length === 0) return "sum-only";
  const unique = new Set(operators);
  if (unique.size === 1) {
    if (unique.has("+")) return "sum-only";
    if (unique.has("-")) return "subtract-only";
    if (unique.has("*")) return "multiply";
    if (unique.has("/")) return "divide";
  }
  // Check if only multiply (with possible parentheses etc.)
  const hasAdd = operators.includes("+") || operators.includes("-");
  const hasMul = operators.includes("*");
  const hasDiv = operators.includes("/");
  if (hasMul && !hasAdd && !hasDiv) return "multiply";
  if (hasDiv && !hasAdd && !hasMul) return "divide";
  return "mixed";
}

/**
 * For a formula like A * B * C, the direct impact of changing variable i is:
 * (newVal_i - oldVal_i) * product(oldVal_j for j != i)
 * Interaction effects capture combined changes.
 */
function calculateMultiplyImpacts(
  variableData: Array<{ nodeId: number; name: string; letter: string; oldValue: number; newValue: number; tier: number }>,
  tier0OldVal: number
): NodeImpact[] {
  const n = variableData.length;
  if (n === 0) return [];

  // Calculate direct impacts
  const directImpacts: number[] = variableData.map((v, i) => {
    const change = v.newValue - v.oldValue;
    let baseProduct = 1;
    for (let j = 0; j < n; j++) {
      if (j !== i) baseProduct *= variableData[j].oldValue;
    }
    return change * baseProduct;
  });

  // Calculate interaction effects recursively
  function calculateInteractions(indices: number[]): number {
    if (indices.length < 2) return 0;
    let total = 0;
    // Product of changes for selected indices, multiplied by old values of others
    const changes = indices.map((i) => variableData[i].newValue - variableData[i].oldValue);
    let changeProduct = 1;
    for (const c of changes) changeProduct *= c;
    let baseProduct = 1;
    for (let j = 0; j < n; j++) {
      if (!indices.includes(j)) baseProduct *= variableData[j].oldValue;
    }
    total = changeProduct * baseProduct;
    return total;
  }

  // Generate all 2-way to n-way interactions
  const interactionTotal = (() => {
    let total = 0;
    // Generate all subsets of size >= 2
    for (let size = 2; size <= n; size++) {
      const combos = getCombinations(n, size);
      for (const combo of combos) {
        total += calculateInteractions(combo);
      }
    }
    return total;
  })();

  // Distribute interaction proportionally
  const totalDirectImpact = directImpacts.reduce((a, b) => a + b, 0);
  const totalDiff = totalDirectImpact + interactionTotal;

  return variableData.map((v, i) => {
    const impact = directImpacts[i];
    // Add proportional share of interaction
    const interactionShare = totalDirectImpact !== 0
      ? (Math.abs(impact) / Math.abs(totalDirectImpact)) * interactionTotal
      : interactionTotal / n;
    const finalImpact = impact + interactionShare;
    const pct = totalDiff !== 0 ? (finalImpact / totalDiff) * 100 : 0;

    return {
      nodeId: v.nodeId,
      name: v.name,
      letter: v.letter,
      oldValue: v.oldValue,
      newValue: v.newValue,
      impact: finalImpact,
      tier: v.tier,
      percentage: pct,
    };
  });
}

/**
 */
function calculateDivideImpacts(
  variableData: Array<{ nodeId: number; name: string; letter: string; oldValue: number; newValue: number; tier: number }>,
  formula: Formula,
  tier0OldVal: number,
  tier0NewVal: number,
  nodeMap: Map<number, NodeWithSceneries>,
  sceneryName: string,
  year1: string,
  year2: string,
  project: ProjectData
): NodeImpact[] {
  // For division formulas, use the simple override approach since interaction decomposition
  // of division is more complex
  const totalDiff = tier0NewVal - tier0OldVal;
  const tier0 = [...nodeMap.values()].find((n) => n.tier === 0);
  if (!tier0) return [];

  return variableData.map((v) => {
    const tier0WithNew = calculateTier0WithOverride(
      tier0, v.nodeId, v.newValue, sceneryName, year1, nodeMap, project
    );
    const impact = tier0WithNew - tier0OldVal;
    const pct = totalDiff !== 0 ? (impact / totalDiff) * 100 : 0;
    return {
      nodeId: v.nodeId,
      name: v.name,
      letter: v.letter,
      oldValue: v.oldValue,
      newValue: v.newValue,
      impact,
      tier: v.tier,
      percentage: pct,
    };
  });
}

/** Helper to generate combinations of size k from [0..n-1] */
function getCombinations(n: number, k: number): number[][] {
  const result: number[][] = [];
  function helper(start: number, combo: number[]) {
    if (combo.length === k) { result.push([...combo]); return; }
    for (let i = start; i < n; i++) {
      combo.push(i);
      helper(i + 1, combo);
      combo.pop();
    }
  }
  helper(0, []);
  return result;
}

export default function InspectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = parseInt(id);
  const router = useRouter();

  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [selectedScenery, setSelectedScenery] = useState(0);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedNodeIds, setSelectedNodeIds] = useState<Set<number> | null>(null);

  const { data: project } = trpc.project.getById.useQuery({ id: projectId });

  // Toggle year selection (max 2)
  const toggleYear = useCallback((year: number) => {
    setSelectedYears((prev) => {
      if (prev.includes(year)) return prev.filter((y) => y !== year);
      if (prev.length >= 2) return [prev[1], year];
      return [...prev, year];
    });
  }, []);

  // Build node map and calculate impacts
  const { impacts, tier0Value, childNodes } = useMemo(() => {
    const empty = { impacts: [] as NodeImpact[], tier0Value: 0, childNodes: [] as NodeWithSceneries[] };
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

    const children = allNodes
      .filter((n) => n.parentNodeId === tier0.id && !n.hiddenNode)
      .filter((n) => selectedNodeIds === null || selectedNodeIds.has(n.id));

    // Get tier-0 baseline values for both years
    const tier0Val1 = getNodeValue(tier0, currentScenery, year1, nodeMap, projectData);
    const tier0Val2 = getNodeValue(tier0, currentScenery, year2, nodeMap, projectData);

    // Build variable data for all children
    const variableData = children.map((node, i) => ({
      nodeId: node.id,
      name: node.description || node.name,
      letter: String.fromCharCode(65 + i),
      oldValue: getNodeValue(node, currentScenery, year1, nodeMap, projectData),
      newValue: getNodeValue(node, currentScenery, year2, nodeMap, projectData),
      tier: node.tier,
    }));

    const formulaType = tier0.formula ? classifyFormulaOperators(tier0.formula as Formula) : "mixed";
    let results: NodeImpact[];

    if (formulaType === "multiply") {
      results = calculateMultiplyImpacts(variableData, tier0Val1);
    } else if (formulaType === "divide") {
      results = calculateDivideImpacts(
        variableData, tier0.formula as Formula, tier0Val1, tier0Val2,
        nodeMap, currentScenery, year1, year2, projectData
      );
    } else {
      // For sum/subtract/mixed: use standard override approach
      const totalDiff = tier0Val2 - tier0Val1;
      results = variableData.map((v) => {
        const tier0WithNewValue = calculateTier0WithOverride(
          tier0, v.nodeId, v.newValue, currentScenery, year1, nodeMap, projectData
        );
        const impact = tier0WithNewValue - tier0Val1;
        const pct = totalDiff !== 0 ? (impact / totalDiff) * 100 : 0;
        return { ...v, impact, percentage: pct };
      });
    }

    // Sort by absolute impact descending
    results.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

    return {
      impacts: results,
      tier0Value: tier0Val1,
      childNodes: children,
    };
  }, [project, selectedYears, selectedScenery, selectedNodeIds]);

  // Bar chart normalization
  const maxBarHeight = 160;
  const maxAbsImpact = Math.max(...impacts.map((i) => Math.abs(i.impact)), 1);

  const calculateBarHeight = (value: number): number => {
    const normalized = (Math.abs(value) / maxAbsImpact) * maxBarHeight;
    return Math.max(normalized, 7);
  };

  // Modal items
  const modalItems = useMemo(() => {
    if (!project?.nodes) return [];
    const tier0 = project.nodes.find((n) => n.tier === 0);
    if (!tier0) return [];

    return project.nodes
      .filter((n) => n.parentNodeId === tier0.id && !n.hiddenNode)
      .map((node) => ({
        nodeId: node.id,
        name: node.description || node.name,
        value: impacts.find((i) => i.nodeId === node.id)?.impact ?? 0,
        isActive: selectedNodeIds === null || selectedNodeIds.has(node.id),
        tier: node.tier,
      }));
  }, [project, impacts, selectedNodeIds]);

  if (!project) {
    return <div className="flex items-center justify-center h-screen text-muted-foreground">Loading...</div>;
  }

  const sceneryNames = (project.sceneryNames as string[]) ?? [];
  const years = project.years;
  const year1 = selectedYears.length >= 1 ? Math.min(...selectedYears) : null;
  const year2 = selectedYears.length >= 2 ? Math.max(...selectedYears) : null;

  return (
    <div className="flex flex-col h-screen">
      <Header title={`Inspect - ${project.name}`} showBack>
        <select
          value={selectedScenery}
          onChange={(e) => setSelectedScenery(Number(e.target.value))}
          className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm"
        >
          {sceneryNames.map((name, i) => (
            <option key={name} value={i}>{name}</option>
          ))}
        </select>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowInfoModal(true)}
          title="Select variables"
        >
          <Settings className="h-4 w-4" />
        </Button>

        <Link
          href={`/project/${projectId}/waterfall${
            selectedNodeIds ? `?nodes=${[...selectedNodeIds].join(",")}` : ""
          }`}
        >
          <Button variant="outline" size="sm">Waterfall</Button>
        </Link>
      </Header>

      <div className="flex-1 overflow-auto p-6">
        {/* Year selector pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          <span className="text-sm text-muted-foreground mr-2 self-center">
            Select 2 years to compare:
          </span>
          {years.map((y) => (
            <button
              key={y}
              onClick={() => toggleYear(y)}
              className={cn(
                "px-3 py-1 rounded-full text-sm font-medium transition-colors border",
                selectedYears.includes(y)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-foreground border-input hover:bg-accent"
              )}
            >
              {y}
            </button>
          ))}
        </div>

        {selectedYears.length !== 2 ? (
          <div className="h-[400px] flex items-center justify-center text-muted-foreground">
            Select exactly 2 years to see impact analysis
          </div>
        ) : (
          <>
            {/* Custom div-based bar chart */}
            <Card className="mb-6">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  Impact Analysis: {year1} vs {year2}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-3 min-h-[200px] pb-8 pt-4 overflow-x-auto">
                  {impacts.map((item, idx) => {
                    const height = calculateBarHeight(item.impact);
                    const isPositive = item.impact >= 0;
                    const isHovered = hoveredBar === idx;

                    return (
                      <div
                        key={item.nodeId}
                        className="flex flex-col items-center gap-1 min-w-[50px] relative"
                        onMouseEnter={() => setHoveredBar(idx)}
                        onMouseLeave={() => setHoveredBar(null)}
                      >
                        {/* Floating value label */}
                        {isHovered && (
                          <div className="absolute -top-8 bg-foreground text-background text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                            {item.impact >= 0 ? "+" : ""}
                            {item.impact.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </div>
                        )}

                        <div
                          className={cn(
                            "w-10 rounded-t transition-all cursor-pointer",
                            isPositive ? "bg-green-500" : "bg-red-500",
                            isHovered && "opacity-80"
                          )}
                          style={{ height: `${height}px` }}
                        />
                        <span className="text-xs font-medium">{item.letter}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Data grid cards */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {impacts.map((item) => (
                <Card key={item.nodeId} className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold bg-muted rounded-full w-6 h-6 flex items-center justify-center">
                      {item.letter}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        item.impact >= 0 ? "text-green-600" : "text-red-600"
                      )}
                    >
                      {item.percentage >= 0 ? "+" : ""}
                      {item.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>{year1}: {item.oldValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                    <span>{year2}: {item.newValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div
                    className={cn(
                      "text-sm font-semibold mt-1 tabular-nums",
                      item.impact >= 0 ? "text-green-600" : "text-red-600"
                    )}
                  >
                    Impact: {item.impact >= 0 ? "+" : ""}
                    {item.impact.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                </Card>
              ))}
            </div>

            {/* Data table */}
            <div className="mt-6 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3">Label</th>
                    <th className="text-left py-2 px-3">Variable</th>
                    <th className="text-right py-2 px-3">{year1}</th>
                    <th className="text-right py-2 px-3">{year2}</th>
                    <th className="text-right py-2 px-3">Impact</th>
                    <th className="text-right py-2 px-3">%</th>
                  </tr>
                </thead>
                <tbody>
                  {impacts.map((row) => (
                    <tr key={row.nodeId} className="border-b">
                      <td className="py-2 px-3 font-medium">{row.letter}</td>
                      <td className="py-2 px-3">{row.name}</td>
                      <td className="py-2 px-3 text-right tabular-nums">
                        {row.oldValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums">
                        {row.newValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td
                        className={cn(
                          "py-2 px-3 text-right tabular-nums font-medium",
                          row.impact >= 0 ? "text-green-600" : "text-red-600"
                        )}
                      >
                        {row.impact >= 0 ? "+" : ""}
                        {row.impact.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td
                        className={cn(
                          "py-2 px-3 text-right tabular-nums",
                          row.percentage >= 0 ? "text-green-600" : "text-red-600"
                        )}
                      >
                        {row.percentage >= 0 ? "+" : ""}
                        {row.percentage.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <InformationModal
        open={showInfoModal}
        onOpenChange={setShowInfoModal}
        items={modalItems}
        baseValue={tier0Value}
        onSave={(ids) => setSelectedNodeIds(new Set(ids))}
      />
    </div>
  );
}
