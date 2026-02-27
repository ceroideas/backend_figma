"use client";

import { use, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import {
  ArrowLeft,
  ArrowRight,
  X,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  BarChart3,
  AlertTriangle,
} from "lucide-react";
import {
  useScenarioOverview,
  useCompareAnalysis,
} from "@/hooks/use-impact-analysis";
import { InformationModal } from "@/components/shared/information-modal";
import { ScenarioCard, type SelectedPoint } from "./ScenarioCard";
import { ImpactCards } from "./ImpactCards";
import { ImpactTable } from "./ImpactTable";
import { detectOverlaps } from "./overlap-detection";
import { typedNodes } from "@ztris/shared";

const fmt = (v: number) =>
  v.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function InspectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const { project, overviewData, tier0Name } = useScenarioOverview({
    slug,
  });

  const [pointA, setPointA] = useState<SelectedPoint | null>(null);
  const [pointB, setPointB] = useState<SelectedPoint | null>(null);
  const [selectedDriverIds, setSelectedDriverIds] = useState<Set<string>>(new Set());
  const [showDetails, setShowDetails] = useState(false);

  const canCompare = pointA !== null && pointB !== null;

  // Run analysis inline when both points are selected
  const analysis = useCompareAnalysis({
    slug,
    sceneryA: pointA?.sceneryIdx ?? 0,
    yearA: String(pointA?.year ?? 0),
    sceneryB: pointB?.sceneryIdx ?? 0,
    yearB: String(pointB?.year ?? 0),
    enabled: canCompare,
  });

  const handleSelectPoint = useCallback(
    (sceneryIdx: number, year: number) => {
      const point = { sceneryIdx, year };

      // If clicking the same bar as A, deselect A
      if (pointA?.sceneryIdx === sceneryIdx && pointA?.year === year) {
        setPointA(pointB);
        setPointB(null);
        return;
      }
      // If clicking the same bar as B, deselect B
      if (pointB?.sceneryIdx === sceneryIdx && pointB?.year === year) {
        setPointB(null);
        return;
      }

      // Set A first, then B
      if (!pointA) {
        setPointA(point);
      } else if (!pointB) {
        setPointB(point);
      } else {
        // Both set — replace B
        setPointB(point);
      }
    },
    [pointA, pointB]
  );

  const getSceneryName = (point: SelectedPoint | null) => {
    if (!point) return "";
    return overviewData[point.sceneryIdx]?.sceneryName ?? "";
  };

  const handleToggleDriver = useCallback((nodeId: string) => {
    setSelectedDriverIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  }, []);

  const overlapWarnings = useMemo(() => {
    if (selectedDriverIds.size < 2 || !analysis.project?.nodes) return [];
    const nodes = typedNodes(analysis.project.nodes);
    return detectOverlaps(nodes, selectedDriverIds);
  }, [selectedDriverIds, analysis.project]);

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-neutral-100 animate-pulse" />
          <span className="text-sm text-neutral-400">Loading analysis…</span>
        </div>
      </div>
    );
  }

  const labelA = pointA
    ? `${pointA.year} · ${getSceneryName(pointA)}`
    : "";
  const labelB = pointB
    ? `${pointB.year} · ${getSceneryName(pointB)}`
    : "";

  const delta = analysis.tier0Value2 - analysis.tier0Value;
  const deltaPercent =
    analysis.tier0Value !== 0
      ? ((analysis.tier0Value2 - analysis.tier0Value) /
          Math.abs(analysis.tier0Value)) *
        100
      : 0;
  const isPositive = delta >= 0;

  return (
    <div className="p-6 lg:p-8 pb-24 min-h-[100dvh]">
      {/* ── Header ── */}
      <div className="mb-6">
        <Link
          href={`/project/${slug}/build`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-neutral-600 transition-colors mb-2"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to Build
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 lg:text-3xl">
          Interaction Analysis
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Select two data points to compare changes in{" "}
          <span className="text-neutral-600 font-medium">{tier0Name}</span>
        </p>
      </div>

      {/* ── Scenario Cards Grid ── */}
      <section className="mb-6">
        <h2 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider mb-3">
          {tier0Name} by Scenario & Year
        </h2>

        <motion.div
          className="grid gap-3"
          style={{
            gridTemplateColumns: `repeat(${overviewData.length}, minmax(0, 1fr))`,
          }}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
        >
          {overviewData.map((scenario) => (
            <ScenarioCard
              key={scenario.sceneryIndex}
              sceneryName={scenario.sceneryName}
              sceneryIndex={scenario.sceneryIndex}
              data={scenario.years}
              pointA={pointA}
              pointB={pointB}
              onSelectPoint={handleSelectPoint}
            />
          ))}
        </motion.div>
      </section>

      {/* ── Inline Analysis (when both points selected) ── */}
      <AnimatePresence mode="wait">
        {canCompare && analysis.impacts.length > 0 ? (
          <motion.div
            key="analysis"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="space-y-6"
          >
            {/* ── KPI Comparison Hero ── */}
            <div className="rounded-xl border border-neutral-200/60 bg-white overflow-hidden shadow-sm">
              <div className="px-5 py-4">
                <div className="flex items-center justify-between gap-6">
                  {/* Point A */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[9px] font-bold w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                        A
                      </span>
                      <p className="text-xs font-medium text-neutral-400 truncate">
                        {labelA}
                      </p>
                    </div>
                    <p className="text-xl font-bold tabular-nums tracking-tight text-neutral-900">
                      {fmt(analysis.tier0Value)} €
                    </p>
                    <p className="text-xs text-neutral-400">{tier0Name}</p>
                  </div>

                  {/* Delta */}
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold",
                        isPositive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      )}
                    >
                      {isPositive ? (
                        <TrendingUp className="h-3.5 w-3.5" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5" />
                      )}
                      {isPositive ? "+" : ""}
                      {deltaPercent.toFixed(1)}%
                    </div>
                    <span
                      className={cn(
                        "text-sm font-semibold tabular-nums font-mono",
                        isPositive ? "text-emerald-600" : "text-red-600"
                      )}
                    >
                      {isPositive ? "+" : ""}
                      {fmt(delta)} €
                    </span>
                  </div>

                  {/* Point B */}
                  <div className="min-w-0 text-right">
                    <div className="flex items-center gap-1.5 mb-0.5 justify-end">
                      <span className="text-[9px] font-bold w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
                        B
                      </span>
                      <p className="text-xs font-medium text-neutral-400 truncate">
                        {labelB}
                      </p>
                    </div>
                    <p className="text-xl font-bold tabular-nums tracking-tight text-neutral-900">
                      {fmt(analysis.tier0Value2)} €
                    </p>
                    <p className="text-xs text-neutral-400">{tier0Name}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Driver Breakdown ── */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
                  Driver Breakdown
                </h2>
                <button
                  onClick={() => analysis.setShowInfoModal(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-neutral-600 transition-colors"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Configure
                </button>
              </div>
              <ImpactCards
                impacts={analysis.enrichedImpacts}
                year1={pointA!.year}
                year2={pointB!.year}
                tier0Value={analysis.tier0Value}
                labelA={labelA}
                labelB={labelB}
                selectedIds={selectedDriverIds}
                onToggleSelect={handleToggleDriver}
                subsystems={analysis.subsystems}
              />

              {/* Overlap warning */}
              <AnimatePresence>
                {overlapWarnings.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden mt-4"
                  >
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 px-5 py-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-amber-800">
                            Potential double-counting
                          </p>
                          <p className="text-xs text-amber-600 mt-0.5 mb-2">
                            Some selected drivers include other selected drivers in their formulas.
                          </p>
                          <ul className="space-y-0.5">
                            {overlapWarnings.map((w) => (
                              <li
                                key={`${w.ancestorId}-${w.descendantId}`}
                                className="text-xs text-amber-700"
                              >
                                <span className="font-medium">{w.ancestorName}</span>{" "}
                                already includes{" "}
                                <span className="font-medium">{w.descendantName}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action bar */}
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-neutral-100">
                <span className="text-sm text-neutral-400">
                  {selectedDriverIds.size > 0
                    ? `${selectedDriverIds.size} driver${selectedDriverIds.size > 1 ? "s" : ""} selected`
                    : "Select drivers to filter waterfall"}
                </span>
                <button
                  onClick={() => {
                    const base = `/project/${slug}/inspect/compare?sa=${pointA!.sceneryIdx}&ya=${pointA!.year}&sb=${pointB!.sceneryIdx}&yb=${pointB!.year}`;
                    const nodes =
                      selectedDriverIds.size > 0
                        ? `&nodes=${[...selectedDriverIds].join(",")}`
                        : "";
                    router.push(base + nodes);
                  }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 px-5 py-2.5 rounded-xl transition-colors shadow-sm"
                >
                  <BarChart3 className="h-4 w-4" />
                  View in Waterfall
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>

            {/* ── Detail Table (collapsible) ── */}
            <section>
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="flex items-center gap-2 w-full group"
              >
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-neutral-400 transition-transform duration-200",
                    showDetails ? "rotate-0" : "-rotate-90"
                  )}
                />
                <span className="text-sm font-semibold text-neutral-900 uppercase tracking-wider">
                  Details
                </span>
                <span className="text-xs text-neutral-400 font-normal normal-case tracking-normal">
                  {showDetails ? "Hide table" : "Show table"}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {showDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4">
                      <ImpactTable
                        impacts={analysis.impacts}
                        year1={pointA!.year}
                        year2={pointB!.year}
                        labelA={labelA}
                        labelB={labelB}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="flex items-center justify-center py-16"
          >
            <div className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 rounded-3xl bg-neutral-100 flex items-center justify-center">
                <ArrowRight className="h-7 w-7 text-neutral-300" />
              </div>
              <h3 className="text-lg font-semibold text-neutral-700 mb-1">
                {pointA ? "Select Point B" : "Pick two data points"}
              </h3>
              <p className="text-sm text-neutral-400 max-w-sm">
                {pointA
                  ? "Click on another bar to select Point B and see the comparison."
                  : "Click on any bar above to select Point A, then click another to select Point B. You can compare across scenarios and years."}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating selection bar ── */}
      <AnimatePresence>
        {(pointA || pointB) && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="sticky bottom-6 z-50 flex justify-center pointer-events-none"
          >
            <div className="rounded-2xl border border-neutral-200 bg-white/95 backdrop-blur-xl shadow-xl px-6 py-4 pointer-events-auto max-w-2xl w-full">
              {/* Top row: Point A → Point B */}
              <div className="flex items-center gap-4">
                {/* Point A */}
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] font-bold w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                    A
                  </span>
                  {pointA ? (
                    <span className="text-sm font-medium text-neutral-900 truncate">
                      {pointA.year} · {getSceneryName(pointA)}
                    </span>
                  ) : (
                    <span className="text-sm text-neutral-400">Select a bar</span>
                  )}
                  {pointA && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPointA(pointB);
                        setPointB(null);
                      }}
                      className="text-neutral-300 hover:text-neutral-500 transition-colors shrink-0"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <ArrowRight className="h-4 w-4 text-neutral-300 shrink-0" />

                {/* Point B */}
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] font-bold w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
                    B
                  </span>
                  {pointB ? (
                    <span className="text-sm font-medium text-neutral-900 truncate">
                      {pointB.year} · {getSceneryName(pointB)}
                    </span>
                  ) : (
                    <span className="text-sm text-neutral-400">Select a bar</span>
                  )}
                  {pointB && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPointB(null);
                      }}
                      className="text-neutral-300 hover:text-neutral-500 transition-colors shrink-0"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Selected drivers + waterfall button (when both points selected) */}
              <AnimatePresence>
                {canCompare && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3 mt-3 border-t border-neutral-100">
                      {/* Selected driver pills */}
                      {selectedDriverIds.size > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {analysis.impacts
                            .filter((i) => selectedDriverIds.has(i.nodeId))
                            .map((i) => (
                              <span
                                key={i.nodeId}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-600 bg-neutral-100 rounded-lg px-2 py-1"
                              >
                                <span
                                  className={cn(
                                    "w-1.5 h-1.5 rounded-full shrink-0",
                                    i.impact >= 0 ? "bg-positive" : "bg-negative"
                                  )}
                                />
                                <span className="truncate max-w-[120px]">{i.name}</span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleDriver(i.nodeId);
                                  }}
                                  className="text-neutral-400 hover:text-neutral-600 transition-colors shrink-0"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                        </div>
                      )}

                      {/* Waterfall button */}
                      <button
                        onClick={() => {
                          const base = `/project/${slug}/inspect/compare?sa=${pointA!.sceneryIdx}&ya=${pointA!.year}&sb=${pointB!.sceneryIdx}&yb=${pointB!.year}`;
                          const nodes =
                            selectedDriverIds.size > 0
                              ? `&nodes=${[...selectedDriverIds].join(",")}`
                              : "";
                          router.push(base + nodes);
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 px-5 py-2.5 rounded-xl transition-colors shadow-sm"
                      >
                        <BarChart3 className="h-4 w-4" />
                        View in Waterfall
                        {selectedDriverIds.size > 0 && (
                          <span className="text-[11px] font-medium text-neutral-400">
                            · {selectedDriverIds.size} driver{selectedDriverIds.size > 1 ? "s" : ""}
                          </span>
                        )}
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <InformationModal
        open={analysis.showInfoModal}
        onOpenChange={analysis.setShowInfoModal}
        items={analysis.modalItems}
        baseValue={analysis.tier0Value}
        onSave={(ids) => analysis.setSelectedNodeIds(new Set(ids))}
      />
    </div>
  );
}
