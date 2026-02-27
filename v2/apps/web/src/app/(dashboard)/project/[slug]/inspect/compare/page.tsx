"use client";

import { use, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  SlidersHorizontal,
} from "lucide-react";
import { useCompareAnalysis } from "@/hooks/use-impact-analysis";
import { InformationModal } from "@/components/shared/information-modal";
import { InlineWaterfall } from "../InlineWaterfall";
import { ImpactCards } from "../ImpactCards";
import { ImpactTable } from "../ImpactTable";

const fmt = (v: number) =>
  v.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function ComparePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const sa = parseInt(searchParams.get("sa") ?? "0");
  const ya = searchParams.get("ya") ?? "2024";
  const sb = parseInt(searchParams.get("sb") ?? "0");
  const yb = searchParams.get("yb") ?? "2024";

  const nodesParam = searchParams.get("nodes");

  const analysis = useCompareAnalysis({
    slug,
    sceneryA: sa,
    yearA: ya,
    sceneryB: sb,
    yearB: yb,
  });

  // Pre-filter nodes from URL param (passed from inspect overview)
  const appliedNodesRef = useRef(false);
  useEffect(() => {
    if (nodesParam && !appliedNodesRef.current && analysis.project) {
      appliedNodesRef.current = true;
      const ids = nodesParam
        .split(",")
        .filter((s) => s.length > 0);
      if (ids.length > 0) {
        analysis.setSelectedNodeIds(new Set(ids));
      }
    }
  }, [nodesParam, analysis.project]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!analysis.project) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-neutral-100 animate-pulse" />
          <span className="text-sm text-neutral-400">Loading analysis…</span>
        </div>
      </div>
    );
  }

  const delta = analysis.tier0Value2 - analysis.tier0Value;
  const deltaPercent =
    analysis.tier0Value !== 0
      ? ((analysis.tier0Value2 - analysis.tier0Value) /
          Math.abs(analysis.tier0Value)) *
        100
      : 0;
  const isPositive = delta >= 0;

  const labelA = `${ya} · ${analysis.sceneryNameA}`;
  const labelB = `${yb} · ${analysis.sceneryNameB}`;

  return (
    <div className="p-6 lg:p-8 min-h-[100dvh]">
      {/* ── Header ── */}
      <div className="mb-6">
        <Link
          href={`/project/${slug}/inspect`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-400 hover:text-neutral-600 transition-colors mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Overview
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-neutral-900 lg:text-5xl">
          Waterfall
        </h1>
        <p className="mt-2 text-base text-neutral-400 lg:text-lg">
          Decomposing changes in{" "}
          <span className="text-neutral-600 font-medium">
            {analysis.tier0Name}
          </span>{" "}
          between{" "}
          <span className="text-neutral-600 font-medium">{labelA}</span> and{" "}
          <span className="text-neutral-600 font-medium">{labelB}</span>
        </p>
      </div>

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="space-y-10"
      >
        {/* ── KPI Comparison Hero ── */}
        <div className="rounded-2xl border border-neutral-200/60 bg-white overflow-hidden shadow-sm">
          <div className="px-6 py-5">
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
                <p className="text-2xl font-bold tabular-nums tracking-tight text-neutral-900">
                  {fmt(analysis.tier0Value)} €
                </p>
                <p className="text-xs text-neutral-400">
                  {analysis.tier0Name}
                </p>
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
                <p className="text-2xl font-bold tabular-nums tracking-tight text-neutral-900">
                  {fmt(analysis.tier0Value2)} €
                </p>
                <p className="text-xs text-neutral-400">
                  {analysis.tier0Name}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Waterfall (Hero Chart) ── */}
        {analysis.waterfallData && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider">
                Waterfall
              </h2>
              <button
                onClick={() =>
                  router.push(
                    `/project/${slug}/waterfall?scenery=${sa}&year1=${ya}&year2=${yb}`
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-400 hover:text-neutral-600 transition-colors"
              >
                Full view
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <InlineWaterfall data={analysis.waterfallData} />
          </section>
        )}

        {/* ── Driver Breakdown ── */}
        {analysis.impacts.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider">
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
              year1={parseInt(ya)}
              year2={parseInt(yb)}
              tier0Value={analysis.tier0Value}
              labelA={labelA}
              labelB={labelB}
              subsystems={analysis.subsystems}
            />
          </section>
        )}

        {/* ── Detail Table ── */}
        {analysis.impacts.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider mb-4">
              Details
            </h2>
            <ImpactTable
              impacts={analysis.impacts}
              year1={parseInt(ya)}
              year2={parseInt(yb)}
              labelA={labelA}
              labelB={labelB}
            />
          </section>
        )}
      </motion.div>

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
