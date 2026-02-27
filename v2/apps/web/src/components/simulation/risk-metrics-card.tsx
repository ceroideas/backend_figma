"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Info } from "lucide-react";
import type { RiskMetrics } from "@ztris/shared";

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function Tooltip({ text }: { text: string }) {
  return (
    <span className="group relative">
      <Info className="h-3 w-3 text-white/30 cursor-help" />
      <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-48 rounded-lg bg-neutral-800 px-2.5 py-1.5 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity z-10 text-center">
        {text}
      </span>
    </span>
  );
}

function MetricItem({
  label,
  value,
  badge,
  tooltip,
}: {
  label: string;
  value: string;
  badge?: { text: string; color: string } | null;
  tooltip?: string;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1 mb-0.5">
        <span className="text-[10px] font-medium text-white/50 uppercase tracking-wider">
          {label}
        </span>
        {tooltip && <Tooltip text={tooltip} />}
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-sm font-semibold tabular-nums text-white truncate">
          {value}
        </span>
        {badge && (
          <span className="inline-flex items-center px-1.5 py-0 rounded text-[9px] font-medium bg-white/15 text-white/80">
            {badge.text}
          </span>
        )}
      </div>
    </div>
  );
}

interface RiskMetricsCardProps {
  metrics: RiskMetrics;
}

function getSkewBadge(skewness: number): { text: string; color: string } | null {
  if (skewness < -0.5) return { text: "Left-skewed", color: "bg-white/15 text-white/80" };
  if (skewness > 0.5) return { text: "Right-skewed", color: "bg-white/15 text-white/80" };
  return { text: "Symmetric", color: "bg-white/15 text-white/80" };
}

function getKurtBadge(kurtosis: number): { text: string; color: string } | null {
  if (kurtosis > 3.5) return { text: "Fat-tailed", color: "bg-white/15 text-white/80" };
  if (kurtosis < 2.5) return { text: "Thin-tailed", color: "bg-white/15 text-white/80" };
  return { text: "Normal-tailed", color: "bg-white/15 text-white/80" };
}

export function RiskMetricsCard({ metrics }: RiskMetricsCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="relative rounded-2xl overflow-hidden"
      style={{ background: "linear-gradient(135deg, #5eead4 0%, #5eead4cc 100%)" }}
    >
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent pointer-events-none" />

      <div className="relative">
        {/* Summary row (always visible) */}
        <div className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-white/60 uppercase tracking-wider">
                Risk Metrics
              </span>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs text-white/50 hover:text-white/80 transition-colors"
            >
              {expanded ? "Less" : "More"}
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Central */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricItem
              label="Mean"
              value={`€${fmt(metrics.mean)}`}
              tooltip="Expected value of the distribution"
            />
            <MetricItem
              label="Median (P50)"
              value={`€${fmt(metrics.median)}`}
              tooltip="50th percentile — half the outcomes are below this"
            />
            <MetricItem
              label="Std Deviation"
              value={`€${fmt(metrics.stdDev)}`}
              tooltip="Measure of spread around the mean"
            />
            <MetricItem
              label="90% Range"
              value={`€${fmt(metrics.p10)} – €${fmt(metrics.p90)}`}
              tooltip="P10 to P90 — 80% of outcomes fall here"
            />
          </div>

          {/* Risk row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-3 pt-3 border-t border-white/10">
            <MetricItem
              label="Skewness"
              value={metrics.skewness.toFixed(3)}
              badge={getSkewBadge(metrics.skewness)}
              tooltip="Asymmetry of the distribution. Negative = left tail heavier"
            />
            <MetricItem
              label="Kurtosis"
              value={metrics.kurtosis.toFixed(3)}
              badge={getKurtBadge(metrics.kurtosis)}
              tooltip="Tail weight. >3 means more extreme outcomes than normal"
            />
            <MetricItem
              label="VaR (5%)"
              value={`€${fmt(metrics.var5)}`}
              tooltip="Value at Risk: 5% of outcomes are worse than this"
            />
            <MetricItem
              label="CVaR (5%)"
              value={`€${fmt(metrics.cvar5)}`}
              tooltip="Expected Shortfall: average of worst 5% outcomes"
            />
          </div>
        </div>

        {/* Expanded details */}
        {expanded && (
          <div className="px-5 pb-5 space-y-4">
            {/* Dispersion */}
            <div className="border-t border-white/10 pt-4">
              <div className="text-[10px] font-medium text-white/50 uppercase tracking-wider mb-2">
                Dispersion
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricItem label="Min" value={`€${fmt(metrics.min)}`} />
                <MetricItem label="Max" value={`€${fmt(metrics.max)}`} />
                <MetricItem label="P10 – P90 Range" value={`€${fmt(metrics.p90 - metrics.p10)}`} />
                <MetricItem
                  label="CV"
                  value={metrics.mean !== 0 ? (metrics.stdDev / Math.abs(metrics.mean) * 100).toFixed(1) + "%" : "—"}
                  tooltip="Coefficient of variation: std dev as % of mean"
                />
              </div>
            </div>

            {/* Deep risk */}
            <div className="border-t border-white/10 pt-4">
              <div className="text-[10px] font-medium text-white/50 uppercase tracking-wider mb-2">
                Deep Risk
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricItem
                  label="VaR (1%)"
                  value={`€${fmt(metrics.var1)}`}
                  tooltip="1-in-100 worst case threshold"
                />
                <MetricItem
                  label="CVaR (1%)"
                  value={`€${fmt(metrics.cvar1)}`}
                  tooltip="Average of worst 1% outcomes"
                />
                <MetricItem label="P5" value={`€${fmt(metrics.p5)}`} />
                <MetricItem label="P95" value={`€${fmt(metrics.p95)}`} />
              </div>
            </div>

            {/* Full percentile row */}
            <div className="border-t border-white/10 pt-4">
              <div className="text-[10px] font-medium text-white/50 uppercase tracking-wider mb-2">
                Full Percentile Table
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-white/10">
                      {["P1", "P5", "P10", "P25", "P50", "P75", "P90", "P95", "P99"].map((p) => (
                        <th key={p} className="py-1.5 px-2 text-center font-medium text-white/50">
                          {p}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {[metrics.p1, metrics.p5, metrics.p10, metrics.p25, metrics.p50, metrics.p75, metrics.p90, metrics.p95, metrics.p99].map(
                        (v, i) => (
                          <td key={i} className="py-2 px-2 text-center tabular-nums font-mono text-white/80">
                            €{fmt(v)}
                          </td>
                        )
                      )}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
