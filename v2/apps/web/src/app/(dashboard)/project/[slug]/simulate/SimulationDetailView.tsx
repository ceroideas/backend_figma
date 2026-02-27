"use client";

import { useMemo, useEffect, useRef, useCallback, useState } from "react";
import { ParentSize } from "@visx/responsive";
import { XlChart } from "@/visx/core/prebuilt";
import { trpc } from "@/lib/trpc-client";
import { computeRiskMetrics, type NodeFormatMap, type NodeDisplayFormat } from "@ztris/shared";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, staggerItem, detailCascade, detailCascadeContainer } from "@/lib/motion";
import { TrendingUp, Activity, BarChart3, Table2, Info } from "lucide-react";
import { toPng } from "html-to-image";
import { HistogramChart } from "./HistogramChart";
import { AnalysisTabs } from "./AnalysisTabs";
import { RunMetadataDrawer } from "@/components/simulation/run-metadata-drawer";
import { AssumptionPanel } from "@/components/node/assumption-panel";
import { RiskMetricsCard } from "@/components/simulation/risk-metrics-card";
import { BusinessQuestionTiles } from "@/components/simulation/business-question-tiles";

const fmt = (v: number) =>
  v.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function SectionHeader({ icon: Icon, label }: { icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon className="h-4 w-4 text-neutral-400" />
      <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">{label}</span>
    </div>
  );
}

interface SimulationDetailViewProps {
  simulationId: string;
  projectId: string;
  project: any;
  strategyProfile?: { name: string; color: string | null } | null;
}

export function SimulationDetailView({
  simulationId,
  projectId,
  project,
  strategyProfile,
}: SimulationDetailViewProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [metadataOpen, setMetadataOpen] = useState(false);

  const { data: simulation, isLoading } = trpc.simulation.getById.useQuery({ id: simulationId });
  const updateSimulation = trpc.simulation.update.useMutation();
  const utils = trpc.useUtils();

  const color = simulation?.color ?? "#14b8a6";
  const samples = useMemo(() => (simulation?.samples as number[]) ?? [], [simulation]);
  const csvData = useMemo(() => (simulation?.csvData as Record<string, number>[]) ?? [], [simulation]);
  const percentiles = useMemo(() => {
    if (!simulation?.operationData) return null;
    const opData = simulation.operationData as number[];
    const pctLabels = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const result: Record<string, number> = {};
    pctLabels.forEach((p, i) => {
      result[String(p)] = opData[i] ?? 0;
    });
    return result;
  }, [simulation]);

  // Chart data from percentiles
  const chartData = useMemo(() => {
    if (!percentiles) return [];
    return Object.entries(percentiles).map(([percentile, value]) => ({
      percentile: `${percentile}%`,
      value,
    }));
  }, [percentiles]);

  // KPI stats
  const stats = useMemo(() => {
    if (!samples.length) return null;
    const sorted = [...samples].sort((a, b) => a - b);
    const n = sorted.length;
    const mean = sorted.reduce((a, b) => a + b, 0) / n;
    const median =
      n % 2 === 0
        ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
        : sorted[Math.floor(n / 2)];
    const variance = sorted.reduce((sum, v) => sum + (v - mean) ** 2, 0) / n;
    const stdDev = Math.sqrt(variance);
    const min = sorted[0];
    const max = sorted[n - 1];
    const p5 = sorted[Math.floor(n * 0.05)];
    const p95 = sorted[Math.floor(n * 0.95)];
    return { mean, median, stdDev, min, max, p5, p95, n };
  }, [samples]);

  // Histogram bins
  const histogramData = useMemo(() => {
    if (!samples.length) return [];
    const sorted = [...samples].sort((a, b) => a - b);
    const binCount = Math.min(30, Math.ceil(Math.sqrt(sorted.length)));
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const binWidth = (max - min) / binCount || 1;
    const bins = Array.from({ length: binCount }, (_, i) => ({
      label: ((min + binWidth * i + min + binWidth * (i + 1)) / 2).toLocaleString(
        "de-DE",
        { maximumFractionDigits: 0 }
      ),
      count: 0,
    }));
    sorted.forEach((v) => {
      const idx = Math.min(Math.floor((v - min) / binWidth), binCount - 1);
      bins[idx].count++;
    });
    return bins;
  }, [samples]);

  // Active node names — all non-meta columns (for histograms, NodeValuesModal)
  const activeNodeNames = useMemo(() => {
    if (!csvData.length) return [];
    return Object.keys(csvData[0]).filter((k) => !k.startsWith("_"));
  }, [csvData]);

  // Sampled node names — only CONSTANT nodes that were actively sampled
  // Excludes VARIABLE (computed) nodes which are algebraically dependent on the output
  const sampledNodeNames = useMemo(() => {
    if (!simulation?.nodes || !project?.nodes || !csvData.length) return [];
    const activeIds = new Set(
      ((simulation.nodes as (string | number)[]) ?? []).map(String)
    );
    const csvColumns = new Set(Object.keys(csvData[0]));
    return project.nodes
      .filter(
        (n: any) =>
          activeIds.has(String(n.id)) &&
          n.type === "CONSTANT" &&
          csvColumns.has(n.name)
      )
      .map((n: any) => n.name);
  }, [simulation, project, csvData]);

  // Sampling method from modelSnapshot
  const samplingMethod = useMemo(() => {
    const snap = simulation?.modelSnapshot as any;
    return snap?.sampling?.method ?? snap?.samplingMethod ?? "mc";
  }, [simulation]);

  // Node display format map: node name → format
  const nodeFormatMap = useMemo<NodeFormatMap>(() => {
    if (!project?.nodes) return {};
    const map: NodeFormatMap = {};
    (project.nodes as any[]).forEach((n: any) => {
      map[n.name] = (n.displayFormat as NodeDisplayFormat) ?? null;
    });
    return map;
  }, [project]);

  // Node unit map: node name → unit string (for fallback inference)
  const nodeUnitMap = useMemo<Record<string, string | null>>(() => {
    if (!project?.nodes) return {};
    const map: Record<string, string | null> = {};
    (project.nodes as any[]).forEach((n: any) => {
      map[n.name] = n.unit ?? null;
    });
    return map;
  }, [project]);

  // Risk metrics
  const riskMetrics = useMemo(() => {
    if (!samples.length) return null;
    return computeRiskMetrics(samples);
  }, [samples]);

  // Per-node histograms (from [simId] page)
  const nodeHistograms = useMemo(() => {
    if (!csvData.length) return [];
    const allKeys = Object.keys(csvData[0]);
    const metaKeys = new Set(["_iteration", "_result"]);
    const nodeKeys = allKeys.filter((k) => !metaKeys.has(k));
    return nodeKeys.map((nodeName) => {
      const nodeSamples = csvData
        .map((row) => Number(row[nodeName]))
        .filter((v) => !isNaN(v));
      return { nodeName, samples: nodeSamples };
    });
  }, [csvData]);

  // Auto-capture chart image if missing
  const captureChartImage = useCallback(async () => {
    const elem = chartContainerRef.current;
    if (!elem) return null;
    try {
      const dataUrl = await toPng(elem, { quality: 0.7, backgroundColor: "#ffffff" });
      return dataUrl;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    if (!simulation || simulation.chartImage || !chartData.length) return;
    const timer = setTimeout(async () => {
      const img = await captureChartImage();
      if (img) {
        updateSimulation.mutate(
          { id: simulationId, chartImage: img },
          { onSuccess: () => utils.simulation.list.invalidate({ projectId }) }
        );
      }
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simulation?.id, simulation?.chartImage, chartData.length]);

  if (isLoading || !simulation) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-neutral-100 animate-pulse" />
          <span className="text-sm text-neutral-400">Loading simulation…</span>
        </div>
      </div>
    );
  }

  const hasSamples = samples.length > 0;
  const hasCsvData = csvData.length > 0;
  const hasChart = chartData.length > 0;

  return (
    <motion.div
      variants={detailCascadeContainer(0.15)}
      initial="hidden"
      animate="visible"
      exit="hidden"
      className="space-y-5"
    >
      {/* Cover hero card */}
      <motion.div variants={detailCascade} className="rounded-2xl border border-neutral-200/60 bg-white overflow-hidden shadow-sm">
        <div className="relative h-48 overflow-hidden">
          {simulation.chartImage ? (
            <img
              src={simulation.chartImage}
              alt={simulation.name ?? "Simulation"}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full"
              style={{
                background: `linear-gradient(135deg, ${color}40, ${color}10, transparent)`,
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
        </div>
        <div className="-mt-14 relative px-6 pb-6">
          <div className="flex items-center gap-3 mb-1">
            <div
              className="w-3 h-3 rounded-full shrink-0 ring-2 ring-white shadow-sm"
              style={{ backgroundColor: color }}
            />
            <h2 className="text-xl font-bold text-neutral-900">
              {simulation.name ?? `Simulation #${simulation.id}`}
            </h2>
          </div>
          {simulation.description && (
            <p className="text-sm text-neutral-500 ml-0.5">{simulation.description}</p>
          )}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {simulation.sceneryName && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-700">
                {simulation.sceneryName}
              </span>
            )}
            {simulation.year && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-700">
                Year {simulation.year}
              </span>
            )}
            <span className="text-xs text-neutral-400">
              {simulation.steps?.toLocaleString("de-DE")} iterations
              {simulation.executionTime ? ` · ${simulation.executionTime.toFixed(1)}s` : ""}
            </span>
            {strategyProfile && (
              <span
                className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold text-white"
                style={{ backgroundColor: strategyProfile.color || "#14b8a6" }}
              >
                {strategyProfile.name}
              </span>
            )}
            <button
              type="button"
              onClick={() => setMetadataOpen(true)}
              className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-neutral-500 bg-neutral-100 hover:bg-neutral-200 transition-colors"
            >
              <Info className="h-3.5 w-3.5" />
              Run Info
            </button>
          </div>
        </div>
      </motion.div>

      {/* Risk Metrics Card */}
      {riskMetrics && (
        <motion.div variants={detailCascade}>
          <RiskMetricsCard metrics={riskMetrics} />
        </motion.div>
      )}

      {/* Business Question Tiles */}
      {hasSamples && (
        <motion.div variants={detailCascade}>
          <BusinessQuestionTiles samples={samples} />
        </motion.div>
      )}

      {/* Histogram */}
      {hasSamples && histogramData.length > 0 && (
        <motion.div variants={detailCascade}>
          <div className="rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
            <SectionHeader icon={Activity} label="Sample Distribution" />
            <div className="h-[280px]">
              <ParentSize>
                {({ width, height }) => (
                  <HistogramChart
                    samples={samples}
                    color={color}
                    width={width}
                    height={height}
                  />
                )}
              </ParentSize>
            </div>
          </div>
        </motion.div>
      )}

      {/* Percentile Distribution Chart */}
      {hasChart && (
        <motion.div variants={detailCascade}>
          <div className="rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
            <SectionHeader icon={BarChart3} label="Percentile Distribution" />
            <div ref={chartContainerRef} className="h-[400px]">
              <ParentSize>
                {({ width, height }) => (
                  <XlChart
                    type="xlColumnClustered"
                    data={chartData}
                    width={width}
                    height={height}
                    palette={[color]}
                    showLegend={false}
                    showGrid={true}
                    columnMapping={{ label: "percentile", values: "value" }}
                    animate={true}
                  />
                )}
              </ParentSize>
            </div>
          </div>
        </motion.div>
      )}

      {/* Percentile Values Table */}
      {percentiles && Object.keys(percentiles).length > 0 && (
        <motion.div variants={detailCascade}>
          <div className="rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
            <SectionHeader icon={Table2} label="Percentile Values" />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-100">
                    {Object.keys(percentiles).map((pct) => (
                      <th
                        key={pct}
                        className="py-2.5 px-2 text-center text-xs font-medium text-neutral-400 uppercase tracking-wider"
                      >
                        {pct}%
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {Object.values(percentiles).map((val, i) => (
                      <td
                        key={i}
                        className="py-3 px-2 text-center tabular-nums font-mono text-sm text-neutral-900"
                      >
                        €{val.toLocaleString("de-DE", { minimumFractionDigits: 2 })}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Analysis Tabs */}
      {hasCsvData && hasSamples && activeNodeNames.length > 0 && (
        <motion.div variants={detailCascade}>
          <AnalysisTabs
            samples={samples}
            csvData={csvData}
            selectedColor={color}
            activeNodeNames={sampledNodeNames.length > 0 ? sampledNodeNames : activeNodeNames}
            samplingMethod={samplingMethod}
            nodeFormatMap={nodeFormatMap}
            nodeUnitMap={nodeUnitMap}
          />
        </motion.div>
      )}

      {/* Assumption Panel */}
      {project?.nodes && (
        <motion.div variants={detailCascade}>
          <AssumptionPanel
            nodes={project.nodes}
            activeNodeIds={(simulation.nodes as string[]) ?? undefined}
          />
        </motion.div>
      )}

      {/* Per-node distributions grid */}
      {nodeHistograms.length > 0 && (
        <motion.div variants={detailCascade}>
          <SectionHeader icon={BarChart3} label="Per-Node Distributions" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nodeHistograms.map(({ nodeName, samples: nodeSamples }) => {
              const unique = new Set(nodeSamples);
              if (unique.size <= 1) return null;
              return (
                <div
                  key={nodeName}
                  className="rounded-xl border border-neutral-200/60 bg-white p-4 shadow-sm"
                >
                  <div className="text-sm font-medium text-neutral-700 mb-2 truncate">
                    {nodeName}
                  </div>
                  <div className="h-[220px]">
                    <ParentSize>
                      {({ width, height }) => (
                        <HistogramChart
                          samples={nodeSamples}
                          color={color}
                          width={width}
                          height={height}
                        />
                      )}
                    </ParentSize>
                  </div>
                  <div className="mt-2 text-xs text-neutral-400 tabular-nums">
                    {nodeSamples.length.toLocaleString("de-DE")} samples ·
                    μ = €{fmt(nodeSamples.reduce((a, b) => a + b, 0) / nodeSamples.length)}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Run Metadata Drawer */}
      <RunMetadataDrawer
        open={metadataOpen}
        onOpenChange={setMetadataOpen}
        simulation={simulation}
        strategyProfile={strategyProfile}
      />
    </motion.div>
  );
}
