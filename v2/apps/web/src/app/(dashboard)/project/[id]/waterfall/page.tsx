"use client";

import { use, useMemo, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc-client";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { InformationModal } from "@/components/shared/information-modal";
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
        if (!refNode) { parts.push("0"); continue; }
        const val = getNodeValue(refNode, sceneryName, year, nodeMap, project);
        parts.push(String(val));
      }
    } else {
      parts.push(String(token));
    }
  }
  return evaluateExpression(parts.join("")) ?? 0;
}

export default function WaterfallPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = parseInt(id);
  const searchParams = useSearchParams();
  const chartRef = useRef<HTMLDivElement>(null);
  const [showNodeSelector, setShowNodeSelector] = useState(false);
  const [selectedScenery, setSelectedScenery] = useState(0);

  const [selectedNodeIds, setSelectedNodeIds] = useState<Set<number> | null>(() => {
    const nodesParam = searchParams.get("nodes");
    if (nodesParam) {
      const ids = nodesParam.split(",").map(Number).filter((n) => !isNaN(n));
      return ids.length > 0 ? new Set(ids) : null;
    }
    return null;
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: project } = trpc.project.getById.useQuery({ id: projectId }) as { data: any };

  type ModalItem = { nodeId: number; name: string; value: number; isActive: boolean; tier: number };
  type ChartResult = {
    chartData: { labels: string[]; values: number[]; measures: string[] } | null;
    modalItems: ModalItem[];
    tier0BaseValue: number;
  };

  const { chartData, modalItems, tier0BaseValue } = useMemo((): ChartResult => {
    const empty: ChartResult = { chartData: null, modalItems: [], tier0BaseValue: 0 };
    if (!project?.nodes) return empty;

    const projectData = toProjectData(project);
    const sceneryNames = projectData.sceneryNames;
    const currentScenery = sceneryNames[selectedScenery] ?? sceneryNames[0];
    if (!currentScenery) return empty;

    const year1 = String(project.yearFrom);
    const year2 = String(project.yearTo);

    const allNodes = typedNodes(project.nodes);
    const nodeMap = buildNodeMap(allNodes);

    const tier0 = allNodes.find((n) => n.tier === 0);
    if (!tier0) return empty;

    const allChildNodes = allNodes.filter(
      (n) => n.parentNodeId === tier0.id && !n.hiddenNode
    );

    // Filter by selected nodes if any
    const childNodes = selectedNodeIds
      ? allChildNodes.filter((n) => selectedNodeIds.has(n.id))
      : allChildNodes;

    const tier0Val1 = getNodeValue(tier0, currentScenery, year1, nodeMap, projectData);
    const tier0Val2 = getNodeValue(tier0, currentScenery, year2, nodeMap, projectData);

    const labels: string[] = [];
    const values: number[] = [];
    const measures: string[] = [];

    // Starting value
    labels.push(`${tier0.name} ${project.yearFrom}`);
    values.push(tier0Val1);
    measures.push("absolute");

    // Child node impacts
    for (const node of childNodes) {
      const val1 = getNodeValue(node, currentScenery, year1, nodeMap, projectData);
      const val2 = getNodeValue(node, currentScenery, year2, nodeMap, projectData);

      const tier0WithNew = calculateTier0WithOverride(
        tier0, node.id, val2, currentScenery, year1, nodeMap, projectData
      );
      const impact = tier0WithNew - tier0Val1;

      labels.push(node.description || node.name);
      values.push(impact);
      measures.push("");
    }

    // Check if impacts sum to total difference
    const sumImpacts = values.slice(1).reduce((a, b) => a + b, 0);
    const expectedDiff = tier0Val2 - tier0Val1;
    if (Math.abs(sumImpacts - expectedDiff) > 0.01) {
      labels.push("Other");
      values.push(expectedDiff - sumImpacts);
      measures.push("");
    }

    // Ending value
    labels.push(`${tier0.name} ${project.yearTo}`);
    values.push(tier0Val2);
    measures.push("total");

    // Build modal items from ALL children (not just selected)
    const items = allChildNodes.map((node) => {
      const val1 = getNodeValue(node, currentScenery, year1, nodeMap, projectData);
      const val2 = getNodeValue(node, currentScenery, year2, nodeMap, projectData);
      const tier0WithNew = calculateTier0WithOverride(
        tier0, node.id, val2, currentScenery, year1, nodeMap, projectData
      );
      const impact = tier0WithNew - tier0Val1;

      return {
        nodeId: node.id,
        name: node.description || node.name,
        value: impact,
        isActive: selectedNodeIds === null || selectedNodeIds.has(node.id),
        tier: node.tier,
      };
    });

    return {
      chartData: { labels, values, measures },
      modalItems: items,
      tier0BaseValue: tier0Val1,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id, project?.nodes?.length, selectedScenery, selectedNodeIds]);

  // Render Plotly chart
  useEffect(() => {
    if (!chartData || !chartRef.current) return;

    const renderChart = async () => {
      const Plotly = await import("plotly.js-dist-min").catch(() => null);
      if (!Plotly || !chartRef.current) return;

      const showAmount = chartData.values.map((v) =>
        v.toLocaleString("de-DE", { maximumFractionDigits: 0 })
      );

      // Color first bar blue
      const barColors: string[] = chartData.measures.map((m, i) => {
        if (m === "absolute" || m === "total") return "gray";
        return chartData.values[i] >= 0 ? "#22c55e" : "#ef4444";
      });
      if (barColors.length > 0) barColors[0] = "#3b82f6";

      const data = [
        {
          name: "Waterfall",
          type: "waterfall" as const,
          orientation: "v" as const,
          measure: chartData.measures,
          x: chartData.labels,
          textposition: "outside",
          text: showAmount,
          y: chartData.values,
          totals: { marker: { color: "gray" } },
          increasing: { marker: { color: "#22c55e" } },
          decreasing: { marker: { color: "#ef4444" } },
          connector: { line: { color: "rgb(63, 63, 63)" } },
          hoverinfo: "skip" as const,
        },
      ];

      const layout = {
        title: { text: "" },
        xaxis: { type: "category" as const },
        yaxis: { type: "linear" as const },
        autosize: true,
        showlegend: false,
        margin: { t: 40, b: 80 },
      };

      Plotly.newPlot(chartRef.current, data, layout, { responsive: true });

      // Restyle first bar to blue
      if (chartRef.current) {
        Plotly.restyle(chartRef.current, { "marker.color": [[barColors]] }, [0]).catch(() => {});
      }
    };

    renderChart();
  }, [chartData]);

  if (!project) {
    return <div className="flex items-center justify-center h-screen text-muted-foreground">Loading...</div>;
  }

  const sceneryNames = (project.sceneryNames as string[]) ?? [];

  return (
    <div className="flex flex-col h-screen">
      <Header title={`Waterfall - ${project.name}`} showBack>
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
          onClick={() => setShowNodeSelector(true)}
          title="Select variables"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </Header>

      <div className="flex-1 p-6">
        {!chartData && (
          <div className="w-full h-[700px] flex items-center justify-center">
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📉</div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No waterfall data</h3>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                A tier-0 variable node with a formula is required to generate the waterfall chart. Set up your financial model in the Build page.
              </p>
            </div>
          </div>
        )}
        <div ref={chartRef} className={`w-full h-[700px] ${!chartData ? 'hidden' : ''}`} />

        {chartData && (
          <div className="mt-6 overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-3">Component</th>
                  <th className="text-right py-2 px-3">Value</th>
                </tr>
              </thead>
              <tbody>
                {chartData.labels.map((label, i) => (
                  <tr key={i} className="border-b">
                    <td className="py-2 px-3">{label}</td>
                    <td
                      className={`py-2 px-3 text-right tabular-nums font-medium ${
                        chartData.measures[i] === "absolute" || chartData.measures[i] === "total"
                          ? ""
                          : chartData.values[i] >= 0
                            ? "text-green-600"
                            : "text-red-600"
                      }`}
                    >
                      {chartData.values[i].toLocaleString("de-DE", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <InformationModal
        open={showNodeSelector}
        onOpenChange={setShowNodeSelector}
        items={modalItems}
        baseValue={tier0BaseValue}
        onSave={(ids) => setSelectedNodeIds(new Set(ids))}
      />
    </div>
  );
}
