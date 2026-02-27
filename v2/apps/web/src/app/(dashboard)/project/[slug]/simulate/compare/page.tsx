"use client";

import { use, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc-client";
import { computeRiskMetrics } from "@ztris/shared";
import { ParentSize } from "@visx/responsive";
import { OverlaidHistogram } from "../OverlaidHistogram";
import { ChevronLeft, ArrowUpDown, Hash } from "lucide-react";
import Link from "next/link";

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function DeltaCell({ a, b, format = "currency" }: { a: number; b: number; format?: "currency" | "number" }) {
  const delta = b - a;
  const pctChange = a !== 0 ? ((b - a) / Math.abs(a)) * 100 : 0;
  const isPositive = delta > 0;
  const color = isPositive ? "text-emerald-600" : delta < 0 ? "text-red-500" : "text-neutral-400";

  return (
    <div className="text-right">
      <span className={`text-xs font-mono tabular-nums ${color}`}>
        {isPositive ? "+" : ""}
        {format === "currency" ? `€${fmt(delta)}` : delta.toFixed(3)}
      </span>
      <span className={`text-[10px] ml-1 ${color}`}>
        ({isPositive ? "+" : ""}{pctChange.toFixed(1)}%)
      </span>
    </div>
  );
}

export default function ComparePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const searchParams = useSearchParams();
  const aId = searchParams.get("a");
  const bId = searchParams.get("b");

  const { data: simA } = trpc.simulation.getById.useQuery(
    { id: aId! },
    { enabled: !!aId }
  );
  const { data: simB } = trpc.simulation.getById.useQuery(
    { id: bId! },
    { enabled: !!bId }
  );

  const samplesA = useMemo(() => (simA?.samples as number[]) ?? [], [simA]);
  const samplesB = useMemo(() => (simB?.samples as number[]) ?? [], [simB]);

  const metricsA = useMemo(() => (samplesA.length > 0 ? computeRiskMetrics(samplesA) : null), [samplesA]);
  const metricsB = useMemo(() => (samplesB.length > 0 ? computeRiskMetrics(samplesB) : null), [samplesB]);

  const colorA = simA?.color ?? "#14b8a6";
  const colorB = simB?.color ?? "#6366f1";

  const snapA = simA?.modelSnapshot as { modelHash?: string } | null;
  const snapB = simB?.modelSnapshot as { modelHash?: string } | null;
  const sameModel = snapA?.modelHash && snapB?.modelHash && snapA.modelHash === snapB.modelHash;

  if (!aId || !bId) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-neutral-400">Missing simulation IDs in URL</p>
      </div>
    );
  }

  if (!simA || !simB || !metricsA || !metricsB) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-neutral-200 border-t-neutral-600" />
      </div>
    );
  }

  const nameA = simA.name ?? "Simulation A";
  const nameB = simB.name ?? "Simulation B";

  const statRows: { label: string; a: number; b: number; format: "currency" | "number" }[] = [
    { label: "Mean", a: metricsA.mean, b: metricsB.mean, format: "currency" },
    { label: "Median", a: metricsA.median, b: metricsB.median, format: "currency" },
    { label: "Std Dev", a: metricsA.stdDev, b: metricsB.stdDev, format: "currency" },
    { label: "Skewness", a: metricsA.skewness, b: metricsB.skewness, format: "number" },
    { label: "Kurtosis", a: metricsA.kurtosis, b: metricsB.kurtosis, format: "number" },
    { label: "VaR (5%)", a: metricsA.var5, b: metricsB.var5, format: "currency" },
    { label: "CVaR (5%)", a: metricsA.cvar5, b: metricsB.cvar5, format: "currency" },
    { label: "VaR (1%)", a: metricsA.var1, b: metricsB.var1, format: "currency" },
    { label: "CVaR (1%)", a: metricsA.cvar1, b: metricsB.cvar1, format: "currency" },
    { label: "P10", a: metricsA.p10, b: metricsB.p10, format: "currency" },
    { label: "P90", a: metricsA.p90, b: metricsB.p90, format: "currency" },
  ];

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href={`/project/${slug}/simulate`}
          className="flex items-center justify-center w-9 h-9 rounded-xl bg-neutral-100 text-neutral-500 hover:bg-neutral-200 transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Compare Simulations</h1>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colorA }} />
              <span className="text-sm text-neutral-600">{nameA}</span>
            </div>
            <ArrowUpDown className="h-3.5 w-3.5 text-neutral-300" />
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colorB }} />
              <span className="text-sm text-neutral-600">{nameB}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Model hash comparison */}
      {snapA?.modelHash && snapB?.modelHash && (
        <div className="flex items-center gap-2 text-xs">
          <Hash className="h-3.5 w-3.5 text-neutral-400" />
          {sameModel ? (
            <span className="text-emerald-600 font-medium">Same model (hash: {snapA.modelHash})</span>
          ) : (
            <span className="text-amber-600 font-medium">
              Different models (A: {snapA.modelHash}, B: {snapB.modelHash})
            </span>
          )}
        </div>
      )}

      {/* Overlaid histogram */}
      <div className="rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
        <div className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-3">
          Distribution Comparison
        </div>
        <div className="h-[300px]">
          <ParentSize>
            {({ width, height }) => (
              <OverlaidHistogram
                samplesA={samplesA}
                samplesB={samplesB}
                colorA={colorA}
                colorB={colorB}
                labelA={nameA}
                labelB={nameB}
                width={width}
                height={height}
              />
            )}
          </ParentSize>
        </div>
      </div>

      {/* Stats diff table */}
      <div className="rounded-2xl border border-neutral-200/60 bg-white p-5 shadow-sm">
        <div className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-3">
          Statistics Comparison
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-100">
                <th className="py-2 px-3 text-left text-xs font-medium text-neutral-400">Metric</th>
                <th className="py-2 px-3 text-right text-xs font-medium" style={{ color: colorA }}>
                  {nameA}
                </th>
                <th className="py-2 px-3 text-right text-xs font-medium" style={{ color: colorB }}>
                  {nameB}
                </th>
                <th className="py-2 px-3 text-right text-xs font-medium text-neutral-400">Delta</th>
              </tr>
            </thead>
            <tbody>
              {statRows.map((row) => (
                <tr key={row.label} className="border-b border-neutral-50 hover:bg-neutral-50/50">
                  <td className="py-2.5 px-3 text-sm font-medium text-neutral-700">{row.label}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-sm text-neutral-800">
                    {row.format === "currency" ? `€${fmt(row.a)}` : row.a.toFixed(3)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-sm text-neutral-800">
                    {row.format === "currency" ? `€${fmt(row.b)}` : row.b.toFixed(3)}
                  </td>
                  <td className="py-2.5 px-3">
                    <DeltaCell a={row.a} b={row.b} format={row.format} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
