"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  TrendingUp, TrendingDown, Crown, ArrowRight, Sliders, Globe,
  Activity, Clock, Layers, Play, ChevronDown, ChevronRight,
  Calendar, User, FileText, Lock, Beaker, ClipboardList, Info,
  Plus, Pencil, EyeOff, Eye,
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════════
   SHARED HELPERS
   ═══════════════════════════════════════════════════════════════ */

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtCompact = (v: number) => {
  const abs = Math.abs(v);
  if (abs >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(v / 1_000).toFixed(1)}K`;
  return v.toFixed(0);
};

const fmtInt = (v: number) => v.toLocaleString("de-DE", { maximumFractionDigits: 0 });

/* ─── Project-defined node colors (from Edit Model card) ──── */
const COLOR_MAIN = "#14b8a6";       // teal
const COLOR_VARIABLE = "#3b82f6";   // blue (legacy default)
const COLOR_CONSTANT = "#f59e0b";   // amber (legacy default)

/* Badge color — unified across all role badges */
const BADGE_BG = "#171717";

function cardGradient(color: string) {
  return `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`;
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 1 — IMPACT CARDS (Glass Teal)
   Stress tests: normal, long names, extreme values, all-zero,
   positive-only, negative-only
   ═══════════════════════════════════════════════════════════════ */

interface MockImpact {
  id: string;
  name: string;
  impact: number;
  percentage: number;
  oldValue: number;
  newValue: number;
  subsystemColor: string;
  subsystemName: string;
}

const IMPACT_NORMAL: MockImpact[] = [
  { id: "1", name: "Unit Price", impact: 12400, percentage: 41.2, oldValue: 42.50, newValue: 49.90, subsystemColor: "#0d9488", subsystemName: "Revenue" },
  { id: "2", name: "Total Units", impact: 8900, percentage: 29.6, oldValue: 3800, newValue: 4910, subsystemColor: "#0d9488", subsystemName: "Revenue" },
  { id: "3", name: "Headcount", impact: -4200, percentage: -14.0, oldValue: 10, newValue: 12, subsystemColor: "#e07070", subsystemName: "Costs" },
  { id: "4", name: "Avg Salary", impact: -3100, percentage: -10.3, oldValue: 58000, newValue: 65000, subsystemColor: "#e07070", subsystemName: "Costs" },
  { id: "5", name: "Growth Rate", impact: 2800, percentage: 9.3, oldValue: 0.10, newValue: 0.15, subsystemColor: "#4facfe", subsystemName: "Growth" },
  { id: "6", name: "Churn Rate", impact: -1500, percentage: -5.0, oldValue: 0.05, newValue: 0.08, subsystemColor: "#e07070", subsystemName: "Costs" },
];

const IMPACT_LONG_NAMES: MockImpact[] = [
  { id: "l1", name: "Average Revenue Per User (Monthly Recurring)", impact: 18200, percentage: 34.5, oldValue: 89.50, newValue: 112.30, subsystemColor: "#0d9488", subsystemName: "Revenue Stream" },
  { id: "l2", name: "Customer Lifetime Value After Discount Application", impact: 7400, percentage: 22.1, oldValue: 4200, newValue: 5600, subsystemColor: "#0d9488", subsystemName: "Revenue Stream" },
  { id: "l3", name: "Total Operating Expenditure Including Overheads", impact: -9800, percentage: -18.6, oldValue: 340000, newValue: 388000, subsystemColor: "#e07070", subsystemName: "Operating Costs" },
  { id: "l4", name: "Employee Benefits & Insurance Cost Per FTE Annual", impact: -2100, percentage: -4.0, oldValue: 12000, newValue: 14200, subsystemColor: "#e07070", subsystemName: "Operating Costs" },
];

const IMPACT_EXTREME: MockImpact[] = [
  { id: "e1", name: "Enterprise ARR", impact: 45_800_000, percentage: 890.3, oldValue: 5_150_000, newValue: 50_950_000, subsystemColor: "#0d9488", subsystemName: "Revenue" },
  { id: "e2", name: "Micro Fee", impact: 0.03, percentage: 0.001, oldValue: 0.12, newValue: 0.15, subsystemColor: "#4facfe", subsystemName: "Fees" },
  { id: "e3", name: "Capex", impact: -28_400_000, percentage: -340.0, oldValue: 8_350_000, newValue: 36_750_000, subsystemColor: "#e07070", subsystemName: "Costs" },
  { id: "e4", name: "Tax Rate", impact: -120, percentage: -0.02, oldValue: 0.21, newValue: 0.23, subsystemColor: "#e07070", subsystemName: "Costs" },
];

const IMPACT_ALL_ZERO: MockImpact[] = [
  { id: "z1", name: "Revenue", impact: 0, percentage: 0, oldValue: 100000, newValue: 100000, subsystemColor: "#0d9488", subsystemName: "Revenue" },
  { id: "z2", name: "Costs", impact: 0, percentage: 0, oldValue: 50000, newValue: 50000, subsystemColor: "#e07070", subsystemName: "Costs" },
  { id: "z3", name: "Growth", impact: 0, percentage: 0, oldValue: 0.10, newValue: 0.10, subsystemColor: "#4facfe", subsystemName: "Growth" },
];

function GlassTealImpactCard({
  item,
  maxAbsImpact,
  selected,
  onClick,
}: {
  item: MockImpact;
  maxAbsImpact: number;
  selected: boolean;
  onClick: () => void;
}) {
  const isPositive = item.impact >= 0;
  const barW = maxAbsImpact > 0 ? Math.min((Math.abs(item.impact) / maxAbsImpact) * 100, 100) : 0;
  const color = item.subsystemColor;
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={onClick}
        className={cn(
          "relative cursor-pointer rounded-2xl overflow-hidden transition-all duration-300",
          "hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/15",
          selected && "ring-2 ring-white/50 ring-offset-2 ring-offset-neutral-100"
        )}
        style={{ background: cardGradient(color) }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
        <div className="relative px-4 py-3.5">
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <span className="text-[12px] font-semibold text-white/90 truncate">{item.name}</span>
            <span className="text-[13px] font-bold tabular-nums text-white whitespace-nowrap">
              {isPositive ? "+" : ""}{fmtCompact(item.impact)} €
            </span>
          </div>
          <div className="relative h-1 rounded-full bg-white/20 overflow-hidden mb-2">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-white/70"
              initial={{ width: 0 }}
              animate={{ width: `${barW}%` }}
              transition={{ type: "spring", stiffness: 200, damping: 24, delay: 0.1 }}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-white/50 tabular-nums">
              {fmt(item.oldValue)} → {fmt(item.newValue)}
            </span>
            <span className="text-[10px] font-bold text-white/70 tabular-nums">
              {isPositive ? "+" : ""}{item.percentage.toFixed(1)}%
            </span>
          </div>
        </div>
      </motion.div>

      {/* Hover detail popover */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="absolute left-0 right-0 top-full mt-2 z-50 pointer-events-none"
          >
            <div className="rounded-xl bg-neutral-900 text-white shadow-xl shadow-black/20 border border-white/[0.06] p-4">
              <p className="text-[12px] font-bold">{item.name}</p>
              <span className="inline-block text-[9px] font-bold text-white/40 uppercase tracking-widest mt-1">
                {item.subsystemName}
              </span>
              <div className="mt-3 pt-3 border-t border-white/10">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[9px] font-medium text-white/40 uppercase tracking-wider mb-0.5">Point A</p>
                    <p className="text-[12px] font-bold tabular-nums text-white/80 font-mono">{fmt(item.oldValue)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-medium text-white/40 uppercase tracking-wider mb-0.5">Point B</p>
                    <p className="text-[12px] font-bold tabular-nums text-white/80 font-mono">{fmt(item.newValue)}</p>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-white/10">
                <p className="text-[9px] font-medium text-white/40 uppercase tracking-wider mb-0.5">Impact on Total</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-bold tabular-nums text-white">
                    {isPositive ? "+" : ""}{fmt(item.impact)} €
                  </span>
                  <span className="text-[11px] font-semibold tabular-nums text-white/60">
                    ({isPositive ? "+" : ""}{item.percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ImpactCardGrid({
  title,
  subtitle,
  items,
  emptyMessage,
}: {
  title: string;
  subtitle: string;
  items: MockImpact[];
  emptyMessage?: string;
}) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const filtered = items.filter(
    (i) => Math.abs(i.impact) >= 0.01 || Math.abs(i.percentage) >= 0.01
  );
  const maxAbs = Math.max(...filtered.map((i) => Math.abs(i.impact)), 1);

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="mb-10">
      <div className="mb-4">
        <h4 className="text-sm font-bold text-neutral-900">{title}</h4>
        <p className="text-xs text-neutral-400 mt-0.5">{subtitle}</p>
      </div>
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/50 p-8 text-center">
          <p className="text-sm text-neutral-400">{emptyMessage ?? "No impactful drivers found."}</p>
          <p className="text-xs text-neutral-300 mt-1">All values are identical between points — no drivers to display.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-w-6xl">
          {filtered.map((item) => (
            <GlassTealImpactCard
              key={item.id}
              item={item}
              maxAbsImpact={maxAbs}
              selected={selectedIds.has(item.id)}
              onClick={() => toggle(item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 2 — NODE CARDS (Glass Gradient)
   Stress tests: all types, roles, badges, long names, selection.
   Colors are FULLY configurable from project settings.
   ═══════════════════════════════════════════════════════════════ */

interface NodeColorConfig {
  root: string;
  variable: string;
  constant: string;
}

const DEFAULT_NODE_COLORS: NodeColorConfig = {
  root: "#171717",     // black
  variable: "#f5f5f5", // clear (near-white)
  constant: "#14b8a6", // teal
};

interface MockNode {
  label: string;
  value: number;
  type: "ROOT" | "VARIABLE" | "CONSTANT";
  isCoreNode?: boolean;
  isExternalSource?: boolean;
  role?: "driver" | "derived" | "assumption" | null;
  hiddenChildCount?: number;
}

const NODES_NORMAL: MockNode[] = [
  { label: "Net Revenue", value: 1245800, type: "ROOT" },
  { label: "Total Revenue", value: 1580000, type: "VARIABLE", isCoreNode: true },
  { label: "Total Costs", value: -334200, type: "VARIABLE", hiddenChildCount: 3 },
  { label: "Unit Price", value: 49.90, type: "CONSTANT", role: "driver" },
  { label: "Total Units", value: 4910, type: "CONSTANT", role: "assumption" },
  { label: "Headcount", value: 12, type: "CONSTANT" },
  { label: "Growth Rate", value: 0.15, type: "CONSTANT", isExternalSource: true, role: "derived" },
];

const NODES_STRESSED: MockNode[] = [
  { label: "Total Consolidated Revenue Including Subsidiaries", value: 458_000_000, type: "ROOT" },
  { label: "Operating Expenditure After Adjustments", value: -125_600_000, type: "VARIABLE", isCoreNode: true },
  { label: "Customer Lifetime Value", value: 8420.50, type: "CONSTANT", role: "driver" },
  { label: "Churn", value: 0.003, type: "CONSTANT", role: "assumption" },
  { label: "FX Rate EUR/USD", value: 1.0842, type: "CONSTANT", isExternalSource: true, role: "derived" },
];

function getNodeColor(type: MockNode["type"], colors: NodeColorConfig): string {
  if (type === "ROOT") return colors.root;
  if (type === "VARIABLE") return colors.variable;
  return colors.constant;
}

/* Detect if a hex color is "light" (needs dark text) */
function isLightColor(hex: string): boolean {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160;
}

function GlassGradientNode({
  node,
  selected,
  onClick,
  colors,
  showToolbar = false,
}: {
  node: MockNode;
  selected: boolean;
  onClick: () => void;
  colors: NodeColorConfig;
  showToolbar?: boolean;
}) {
  const color = getNodeColor(node.type, colors);
  const isRoot = node.type === "ROOT";
  const isLight = isLightColor(color);

  // Text colors adapt: dark text on light bg, white text on dark bg
  const textPrimary = isLight ? "text-neutral-900" : "text-white";
  const textSecondary = isLight ? "text-neutral-500" : "text-white/55";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      onClick={onClick}
      className={cn(
        "relative group cursor-pointer overflow-visible transition-all duration-300",
        "hover:-translate-y-0.5",
        node.isCoreNode ? "w-[190px] h-[64px]" : "w-[168px] h-[56px]",
        selected
          ? "ring-2 ring-offset-2 ring-offset-neutral-100 shadow-xl shadow-black/20"
          : "shadow-md shadow-black/10 hover:shadow-xl hover:shadow-black/18"
      )}
      style={{
        '--tw-ring-color': isLight ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.5)',
      } as React.CSSProperties}
    >
      {/* Card body — reduced border radius for squarer feel */}
      <div
        className={cn(
          "absolute inset-0 overflow-hidden",
          node.isCoreNode ? "rounded-xl" : "rounded-lg"
        )}
        style={{
          background: isLight
            ? `linear-gradient(135deg, ${color} 0%, ${color} 100%)`
            : isRoot
              ? `linear-gradient(135deg, ${color} 0%, #262626 100%)`
              : `linear-gradient(135deg, ${color} 0%, ${color}bb 100%)`,
          border: isLight ? '1px solid rgba(0,0,0,0.08)' : undefined,
        }}
      >
        {/* Dark overlay (only on dark cards) */}
        {!isLight && (
          <div className={cn(
            "absolute inset-0 pointer-events-none",
            isRoot
              ? "bg-gradient-to-t from-black/20 to-transparent"
              : "bg-gradient-to-t from-black/35 via-black/10 to-transparent"
          )} />
        )}

        {/* Subtle inner border for depth */}
        <div className={cn("absolute inset-0 pointer-events-none", node.isCoreNode ? "rounded-xl" : "rounded-lg")}
          style={{
            boxShadow: isLight
              ? "inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -1px 0 rgba(0,0,0,0.04)"
              : "inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(0,0,0,0.15)",
          }}
        />

        {/* Selected overlay */}
        {selected && (
          <div className={cn(
            "absolute inset-0 pointer-events-none",
            isLight ? "bg-black/5" : "bg-white/10"
          )} />
        )}
      </div>

      {/* Floating toolbar (hover) */}
      {showToolbar && (
        <>
          <div className="absolute -top-10 left-0 right-0 h-10 opacity-0 z-[5]" />
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
            <div className="flex items-center gap-0.5 bg-neutral-900/95 backdrop-blur-md rounded-lg shadow-xl shadow-black/20 px-1.5 py-1 border border-white/[0.06]">
              <button className="p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/15 transition-colors" onClick={(e) => e.stopPropagation()} title="Add child">
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button className="p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/15 transition-colors" onClick={(e) => e.stopPropagation()} title="Edit">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button className="p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/15 transition-colors" onClick={(e) => e.stopPropagation()} title="Hide">
                <EyeOff className="h-3.5 w-3.5" />
              </button>
              {(node.hiddenChildCount ?? 0) > 0 && (
                <button className="p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/15 transition-colors flex items-center gap-1" onClick={(e) => e.stopPropagation()} title="Show hidden">
                  <span className="text-[10px] font-bold">{node.hiddenChildCount}</span>
                  <Eye className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* Core node badge */}
      {node.isCoreNode && (
        <div
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-md flex items-center justify-center z-10"
          style={{ backgroundColor: BADGE_BG, boxShadow: "0 2px 6px rgba(0,0,0,0.25)" }}
        >
          <Crown className="h-3 w-3 text-white" />
        </div>
      )}

      {/* External source badge */}
      {node.isExternalSource && (
        <div
          className="absolute -right-1 top-1/2 -translate-y-1/2 w-4 h-4 rounded-md flex items-center justify-center z-10"
          style={{ backgroundColor: BADGE_BG, boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }}
        >
          <ArrowRight className="h-2.5 w-2.5 text-white" />
        </div>
      )}

      {/* Role badges — unified background */}
      {node.role === "driver" && !isRoot && (
        <div
          className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-md flex items-center justify-center z-10"
          style={{ backgroundColor: BADGE_BG, boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }}
          title="Driver"
        >
          <Sliders className="h-2.5 w-2.5 text-white" />
        </div>
      )}
      {node.role === "derived" && !isRoot && (
        <div
          className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-md flex items-center justify-center z-10"
          style={{ backgroundColor: BADGE_BG, boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }}
          title="Derived"
        >
          <TrendingUp className="h-2.5 w-2.5 text-white" />
        </div>
      )}
      {node.role === "assumption" && !isRoot && (
        <div
          className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-md flex items-center justify-center z-10"
          style={{ backgroundColor: BADGE_BG, boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }}
          title="Assumption"
        >
          <Globe className="h-2.5 w-2.5 text-white" />
        </div>
      )}

      {/* Content */}
      <div className="relative flex flex-col items-center justify-center h-full z-[1]">
        <div className={cn(
          "text-[10px] font-semibold uppercase tracking-wider truncate",
          textSecondary,
          node.isCoreNode ? "max-w-[168px]" : "max-w-[148px]"
        )}>
          {node.label}
        </div>
        <div className={cn("text-[15px] font-bold tabular-nums mt-0.5", textPrimary, !isLight && "drop-shadow-sm")}>
          {fmt(node.value)}
        </div>
      </div>

    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 3 — SCENARIO CARD (On-brand white)
   ═══════════════════════════════════════════════════════════════ */

interface MockSceneryData {
  year: number;
  value: number;
}

const SCENERY_DATA: MockSceneryData[] = [
  { year: 2024, value: 980000 },
  { year: 2025, value: 1120000 },
  { year: 2026, value: 1245000 },
  { year: 2027, value: 1380000 },
  { year: 2028, value: 1510000 },
];

function ScenarioCard({
  name,
  data,
  pointA,
  pointB,
  onSelectYear,
}: {
  name: string;
  data: MockSceneryData[];
  pointA: number | null;
  pointB: number | null;
  onSelectYear: (year: number) => void;
}) {
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.value));
  const minVal = Math.min(0, ...data.map((d) => d.value));
  const range = maxVal - minVal || 1;
  const chartH = 160;
  const barMaxH = chartH - 24;

  const getBarH = (val: number) => Math.max(((val - minVal) / range) * barMaxH, 6);

  const getLabel = (year: number): "A" | "B" | null => {
    if (pointA === year) return "A";
    if (pointB === year) return "B";
    return null;
  };

  return (
    <div className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm p-5 hover:shadow-md transition-shadow overflow-hidden">
      <h3 className="text-sm font-semibold text-neutral-900 mb-4 truncate">{name}</h3>

      <div className="flex items-end gap-1 overflow-hidden" style={{ height: `${chartH}px` }}>
        {data.map((d, i) => {
          const label = getLabel(d.year);
          const isSelected = label !== null;
          const isHovered = hoveredYear === d.year;
          const barH = getBarH(d.value);

          return (
            <div
              key={d.year}
              className="flex-1 min-w-0 flex flex-col items-center justify-end cursor-pointer group relative"
              onClick={() => onSelectYear(d.year)}
              onMouseEnter={() => setHoveredYear(d.year)}
              onMouseLeave={() => setHoveredYear(null)}
            >
              {label && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={cn(
                    "absolute -top-1 z-10 text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center text-white",
                    label === "A" ? "bg-teal-700" : "bg-teal-500"
                  )}
                >
                  {label}
                </motion.span>
              )}
              <div
                className={cn(
                  "text-[10px] font-semibold tabular-nums mb-1 transition-all duration-200 font-mono whitespace-nowrap",
                  isSelected || isHovered ? "opacity-100" : "opacity-0",
                  isSelected ? "text-neutral-900" : "text-neutral-400"
                )}
              >
                {fmtInt(d.value)}
              </div>
              <motion.div
                className={cn(
                  "w-full max-w-[56px] rounded-md transition-all duration-200",
                  isSelected
                    ? label === "A" ? "bg-teal-600" : "bg-teal-400"
                    : "bg-teal-100 group-hover:bg-teal-200"
                )}
                initial={{ height: 0 }}
                animate={{ height: `${barH}px` }}
                transition={{ type: "spring", stiffness: 200, damping: 24, delay: i * 0.03 }}
              />
            </div>
          );
        })}
      </div>

      <div className="flex gap-1 mt-2.5 pt-2.5 border-t border-teal-100 overflow-hidden">
        {data.map((d) => {
          const label = getLabel(d.year);
          return (
            <div
              key={d.year}
              className={cn(
                "flex-1 min-w-0 flex flex-col items-center cursor-pointer transition-colors",
                label ? "text-teal-800" : "text-neutral-400 hover:text-teal-600"
              )}
              onClick={() => onSelectYear(d.year)}
            >
              <span className={cn("text-[10px]", label ? "font-bold" : "font-medium")}>{d.year}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 4 — ASSUMPTION CARD (On-brand white + hover detail)
   ═══════════════════════════════════════════════════════════════ */

interface MockAssumption {
  id: string;
  name: string;
  type: string;
  unit: string | null;
  distName: string;
  distParams: Record<string, number>;
  constraintMin: number | null;
  constraintMax: number | null;
  source: string | null;
  owner: string | null;
  fitMethod: string | null;
  lastValidated: string | null;
  notes: string | null;
}

const ASSUMPTIONS: MockAssumption[] = [
  {
    id: "a1", name: "Unit Price", type: "CONSTANT", unit: "€",
    distName: "Normal", distParams: { mean: 49.90, stdDev: 5.2 },
    constraintMin: 30, constraintMax: 80,
    source: "Market research Q4 2025", owner: "Finance Team",
    fitMethod: "MLE", lastValidated: "2026-01-15", notes: "Based on 200 customer surveys",
  },
  {
    id: "a2", name: "Churn Rate", type: "CONSTANT", unit: "%",
    distName: "Beta", distParams: { alpha: 2, beta: 40 },
    constraintMin: 0, constraintMax: 0.25,
    source: null, owner: null, fitMethod: null, lastValidated: null, notes: null,
  },
  {
    id: "a3", name: "Customer Acquisition Cost Per Channel Per Region Adjusted", type: "CONSTANT", unit: "€",
    distName: "Triangular", distParams: { min: 120, mode: 180, max: 350 },
    constraintMin: 100, constraintMax: null,
    source: "Historical data 2023-2025", owner: "Growth Team",
    fitMethod: "Regression", lastValidated: "2025-12-01", notes: "Includes seasonality adjustment factor",
  },
];

function AssumptionCardOnBrand({
  assumption,
}: {
  assumption: MockAssumption;
}) {
  const [hovered, setHovered] = useState(false);
  const hasConstraints = assumption.constraintMin != null || assumption.constraintMax != null;
  const hasMetadata = assumption.source || assumption.owner || assumption.fitMethod || assumption.notes;

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Compact card */}
      <div className="rounded-xl border border-neutral-200/60 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
        <h4 className="text-sm font-semibold text-neutral-900 truncate">{assumption.name}</h4>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-[10px] font-medium text-neutral-500 bg-neutral-100 px-1.5 py-0.5 rounded">
            {assumption.distName}
          </span>
          {assumption.unit && <span className="text-[10px] text-neutral-400">{assumption.unit}</span>}
          {hasConstraints && <Lock className="h-3 w-3 text-neutral-300" />}
          {hasMetadata && <FileText className="h-3 w-3 text-neutral-300" />}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2">
          {Object.entries(assumption.distParams).map(([k, v]) => (
            <span key={k} className="text-[11px] text-neutral-500">
              <span className="font-medium text-neutral-600">{k}</span>: {String(v)}
            </span>
          ))}
        </div>
      </div>

      {/* Hover detail popover */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="absolute left-0 right-0 top-full mt-2 z-50 pointer-events-none"
          >
            <div className="rounded-xl bg-neutral-900 text-white shadow-xl shadow-black/20 border border-white/[0.06] p-4">
              <p className="text-[12px] font-bold">{assumption.name}</p>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-[9px] font-bold text-white/40 bg-white/10 px-1.5 py-0.5 rounded">{assumption.type}</span>
                <span className="text-[9px] font-bold text-white/40 bg-white/10 px-1.5 py-0.5 rounded">{assumption.distName}</span>
                {assumption.unit && <span className="text-[9px] text-white/30">{assumption.unit}</span>}
              </div>
              {/* Params */}
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-3">
                {Object.entries(assumption.distParams).map(([k, v]) => (
                  <span key={k} className="text-[10px] text-white/50"><span className="font-medium text-white/60">{k}</span>: {String(v)}</span>
                ))}
              </div>
              {/* Constraints */}
              {hasConstraints && (
                <div className="mt-2 flex items-center gap-2 text-[10px] text-white/40">
                  <Lock className="h-3 w-3 text-white/30 shrink-0" />
                  {assumption.constraintMin != null && `Min: ${assumption.constraintMin}`}
                  {assumption.constraintMin != null && assumption.constraintMax != null && " · "}
                  {assumption.constraintMax != null && `Max: ${assumption.constraintMax}`}
                </div>
              )}
              {/* Metadata */}
              {hasMetadata && (
                <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5">
                  {assumption.source && <div className="flex items-center gap-1.5 text-[10px] text-white/40"><FileText className="h-3 w-3 text-white/30 shrink-0" />{assumption.source}</div>}
                  {assumption.owner && <div className="flex items-center gap-1.5 text-[10px] text-white/40"><User className="h-3 w-3 text-white/30 shrink-0" />{assumption.owner}</div>}
                  {assumption.fitMethod && <div className="flex items-center gap-1.5 text-[10px] text-white/40"><Beaker className="h-3 w-3 text-white/30 shrink-0" />{assumption.fitMethod}</div>}
                  {assumption.lastValidated && <div className="flex items-center gap-1.5 text-[10px] text-white/40"><Calendar className="h-3 w-3 text-white/30 shrink-0" />Validated {new Date(assumption.lastValidated).toLocaleDateString()}</div>}
                  {assumption.notes && <p className="text-[10px] text-white/30 italic mt-1">{assumption.notes}</p>}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 5 — SIMULATION CARD (Glass Teal)
   ═══════════════════════════════════════════════════════════════ */

interface MockSimulation {
  id: string;
  name: string;
  color: string;
  steps: number;
  sceneryName: string;
  year: string;
  executionTime: number;
  strategyProfile?: { name: string; color: string } | null;
}

const SIMULATIONS: MockSimulation[] = [
  { id: "s1", name: "Base Case Scenario", color: "#0d9488", steps: 10000, sceneryName: "Optimistic", year: "2026", executionTime: 2.4 },
  { id: "s2", name: "Stress Test with Extended Parameter Range Including Edge Cases", color: "#4facfe", steps: 50000, sceneryName: "Pessimistic", year: "2027", executionTime: 12.1, strategyProfile: { name: "Aggressive Growth", color: "#7c3aed" } },
  { id: "s3", name: "Quick Run", color: "#f59e0b", steps: 1000, sceneryName: "Base", year: "2025", executionTime: 0.3 },
];

function GlassTealSimulationCard({
  sim,
  selected,
  onClick,
}: {
  sim: MockSimulation;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className={cn(
        "group/card w-full text-left rounded-2xl overflow-hidden cursor-pointer transition-all duration-300",
        "hover:shadow-xl hover:shadow-black/15 hover:-translate-y-0.5",
        selected
          ? "ring-2 ring-white/50 ring-offset-2 ring-offset-neutral-100"
          : ""
      )}
    >
      {/* Cover area — 16:9 aspect */}
      <div className="relative aspect-[16/9] overflow-hidden">
        <div
          className="w-full h-full transition-transform duration-700 group-hover/card:scale-105"
          style={{ background: `linear-gradient(135deg, ${sim.color}, ${sim.color}88, ${sim.color}44)` }}
        />
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />

        {/* Info overlaid at bottom */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-3 pt-6">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full shrink-0 ring-1 ring-white/30" style={{ backgroundColor: sim.color }} />
            <h3 className="font-semibold text-sm text-white truncate drop-shadow-sm">{sim.name}</h3>
          </div>
          <div className="flex items-center gap-3 mt-1.5 text-[10px] text-white/40 font-medium flex-wrap">
            <span className="inline-flex items-center gap-1">
              <Activity className="h-2.5 w-2.5" />
              {sim.steps.toLocaleString("de-DE")} steps
            </span>
            <span>{sim.sceneryName}</span>
            <span>{sim.year}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-2.5 w-2.5" />
              {sim.executionTime.toFixed(1)}s
            </span>
          </div>
          {sim.strategyProfile && (
            <span
              className="inline-flex items-center mt-2 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white/90"
              style={{ backgroundColor: sim.strategyProfile.color }}
            >
              {sim.strategyProfile.name}
            </span>
          )}
        </div>

        {/* Selected glow dot */}
        {selected && (
          <div
            className="absolute top-2.5 left-2.5 w-2.5 h-2.5 rounded-full animate-pulse"
            style={{ backgroundColor: sim.color, boxShadow: `0 0 10px ${sim.color}` }}
          />
        )}
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 6 — RISK METRICS CARD (On-brand white)
   ═══════════════════════════════════════════════════════════════ */

interface MockRiskMetrics {
  mean: number;
  median: number;
  stdDev: number;
  skewness: number;
  kurtosis: number;
  var5: number;
  cvar5: number;
  p10: number;
  p90: number;
}

const RISK_METRICS: MockRiskMetrics = {
  mean: 1245800, median: 1230500, stdDev: 185400,
  skewness: 0.32, kurtosis: 3.1,
  var5: 920000, cvar5: 850000,
  p10: 1010000, p90: 1480000,
};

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
        <span className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">{label}</span>
        {tooltip && (
          <span className="group relative">
            <Info className="h-3 w-3 text-neutral-300 cursor-help" />
            <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-48 rounded-lg bg-neutral-800 px-2.5 py-1.5 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity z-10 text-center">
              {tooltip}
            </span>
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-sm font-semibold tabular-nums text-neutral-900 truncate">{value}</span>
        {badge && (
          <span className={`inline-flex items-center px-1.5 py-0 rounded text-[9px] font-medium ${badge.color}`}>
            {badge.text}
          </span>
        )}
      </div>
    </div>
  );
}

function RiskMetricsOnBrand({ metrics }: { metrics: MockRiskMetrics }) {
  const [expanded, setExpanded] = useState(false);
  const skewBadge = metrics.skewness > 0.5 ? { text: "Right-skewed", color: "bg-blue-50 text-blue-700" }
    : metrics.skewness < -0.5 ? { text: "Left-skewed", color: "bg-amber-50 text-amber-700" }
    : { text: "Symmetric", color: "bg-neutral-100 text-neutral-500" };
  const kurtBadge = metrics.kurtosis > 3.5 ? { text: "Fat-tailed", color: "bg-red-50 text-red-700" }
    : metrics.kurtosis < 2.5 ? { text: "Thin-tailed", color: "bg-emerald-50 text-emerald-700" }
    : { text: "Normal-tailed", color: "bg-neutral-100 text-neutral-500" };

  return (
    <div className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm overflow-hidden">
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Risk Metrics</span>
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            {expanded ? "Less" : "More"}
            {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricItem label="Mean" value={`€${fmt(metrics.mean)}`} tooltip="Expected value" />
          <MetricItem label="Median" value={`€${fmt(metrics.median)}`} tooltip="50th percentile" />
          <MetricItem label="Std Dev" value={`€${fmt(metrics.stdDev)}`} tooltip="Spread around mean" />
          <MetricItem label="90% Range" value={`€${fmt(metrics.p10)} – €${fmt(metrics.p90)}`} tooltip="P10 to P90" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-3 pt-3 border-t border-neutral-100">
          <MetricItem label="Skewness" value={metrics.skewness.toFixed(3)} badge={skewBadge} />
          <MetricItem label="Kurtosis" value={metrics.kurtosis.toFixed(3)} badge={kurtBadge} />
          <MetricItem label="VaR (5%)" value={`€${fmt(metrics.var5)}`} tooltip="5% worst case" />
          <MetricItem label="CVaR (5%)" value={`€${fmt(metrics.cvar5)}`} tooltip="Average of worst 5%" />
        </div>
      </div>

      {expanded && (
        <div className="px-5 pb-5 border-t border-neutral-100 pt-4">
          <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-2">Dispersion</div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricItem label="P10-P90 Range" value={`€${fmt(metrics.p90 - metrics.p10)}`} />
            <MetricItem label="CV" value={metrics.mean !== 0 ? (metrics.stdDev / Math.abs(metrics.mean) * 100).toFixed(1) + "%" : "—"} tooltip="Std dev as % of mean" />
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 7 — ASSUMPTION PANEL (On-brand white wrapper)
   ═══════════════════════════════════════════════════════════════ */

function AssumptionPanelOnBrand({ assumptions }: { assumptions: MockAssumption[] }) {
  const [expanded, setExpanded] = useState(true);
  const documented = assumptions.filter(a => a.source || a.owner || a.fitMethod || a.notes).length;

  return (
    <div className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between w-full px-5 py-4 text-left"
      >
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-neutral-400" />
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Assumptions</span>
          <span className="text-[10px] text-neutral-400">{documented}/{assumptions.length} documented</span>
        </div>
        {expanded ? <ChevronDown className="h-4 w-4 text-neutral-400" /> : <ChevronRight className="h-4 w-4 text-neutral-400" />}
      </button>
      {expanded && (
        <div className="px-5 pb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {assumptions.map((a) => (
            <AssumptionCardOnBrand key={a.id} assumption={a} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SECTION 8 — MODALS & DIALOGS (Build page style)
   ═══════════════════════════════════════════════════════════════ */

function Portal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;
  return createPortal(children, document.body);
}

function ModalDemoSection() {
  const [activeModal, setActiveModal] = useState<"node-form" | "confirm-delete" | "side-panel" | null>(null);

  return (
    <div>
      {/* Trigger buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => setActiveModal("node-form")}
          className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
        >
          Node Form Dialog
        </button>
        <button
          onClick={() => setActiveModal("confirm-delete")}
          className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-500 transition-colors"
        >
          Confirm Delete
        </button>
        <button
          onClick={() => setActiveModal("side-panel")}
          className="px-4 py-2 rounded-xl border border-neutral-200 bg-white text-neutral-700 text-sm font-medium hover:bg-neutral-50 transition-colors"
        >
          Side Panel (Ontology)
        </button>
      </div>

      {/* All modals rendered via portal to escape backdrop-blur containing block */}
      <Portal>
        {/* Node Form Dialog */}
        <AnimatePresence>
          {activeModal === "node-form" && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[200] bg-black/45 backdrop-blur-[10px]"
                onClick={() => setActiveModal(null)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 20 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="fixed inset-0 z-[200] flex items-center justify-center p-4 pointer-events-none"
              >
                <div className="bg-white rounded-2xl shadow-2xl border border-neutral-200/60 w-full max-w-5xl max-h-[90vh] overflow-y-auto pointer-events-auto">
                  {/* Header */}
                  <div className="flex items-center justify-between px-7 pt-7 pb-0 sm:px-8 sm:pt-8">
                    <h2 className="text-xl font-bold text-neutral-900">Edit Variable</h2>
                    <button onClick={() => setActiveModal(null)} className="text-neutral-400 hover:text-neutral-600 transition-colors text-lg">✕</button>
                  </div>

                  {/* Body */}
                  <div className="px-7 py-6 sm:px-8 space-y-5">
                    {/* Name field */}
                    <div>
                      <label className="text-[10px] font-medium text-neutral-500 uppercase tracking-wider">Name</label>
                      <input type="text" defaultValue="Total Revenue" className="mt-1 w-full h-10 rounded-xl border border-neutral-200 px-3 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-300 transition-shadow" />
                    </div>
                    {/* Description */}
                    <div>
                      <label className="text-[10px] font-medium text-neutral-500 uppercase tracking-wider">Description</label>
                      <input type="text" defaultValue="Sum of all revenue streams" className="mt-1 w-full h-10 rounded-xl border border-neutral-200 px-3 text-sm text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-300 transition-shadow" />
                    </div>
                    {/* Type toggle */}
                    <div className="flex gap-2">
                      <button className="flex-1 h-10 rounded-xl bg-neutral-900 text-white text-sm font-medium">Variable</button>
                      <button className="flex-1 h-10 rounded-xl border border-neutral-200 text-neutral-500 text-sm font-medium hover:bg-neutral-50">Constant</button>
                    </div>
                    {/* Formula placeholder */}
                    <div>
                      <label className="text-[10px] font-medium text-neutral-500 uppercase tracking-wider">Formula</label>
                      <div className="mt-1 flex items-center gap-2 p-3 rounded-xl border border-neutral-200 bg-neutral-50 min-h-[48px]">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 text-xs font-medium">Unit Price</span>
                        <span className="text-neutral-400 text-sm">×</span>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 text-xs font-medium">Total Units</span>
                      </div>
                    </div>
                    {/* Assumption metadata (collapsed preview) */}
                    <div className="rounded-xl border border-neutral-200/60 p-4">
                      <div className="flex items-center gap-2">
                        <ClipboardList className="h-4 w-4 text-neutral-400" />
                        <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Assumption Metadata</span>
                        <span className="text-[10px] text-neutral-300">(for constants)</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between px-7 pb-7 pt-0 sm:px-8 sm:pb-8">
                    <button className="px-4 py-2 rounded-xl text-red-500 text-sm font-medium hover:bg-red-50 transition-colors">Delete Node</button>
                    <button className="px-6 py-2.5 rounded-xl bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors">Save</button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Confirm Delete Dialog */}
        <AnimatePresence>
          {activeModal === "confirm-delete" && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[200] bg-black/45 backdrop-blur-[10px]"
                onClick={() => setActiveModal(null)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="fixed inset-0 z-[200] flex items-center justify-center p-4"
              >
                <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl border border-neutral-200/60">
                  <h3 className="text-lg font-bold text-neutral-900">Delete &quot;Total Revenue&quot;?</h3>
                  <p className="mt-2 text-sm text-neutral-500">
                    This will permanently delete the node and all its children. This action cannot be undone.
                  </p>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setActiveModal(null)}
                      className="flex-1 h-10 rounded-xl border border-neutral-200 text-neutral-700 text-sm font-medium hover:bg-neutral-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => setActiveModal(null)}
                      className="flex-1 h-10 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-500 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Side Panel (Ontology style) */}
        <AnimatePresence>
          {activeModal === "side-panel" && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[200] bg-black/20"
                onClick={() => setActiveModal(null)}
              />
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="fixed top-20 left-8 z-[201] w-[280px] rounded-2xl bg-white/95 backdrop-blur-xl shadow-xl shadow-black/[0.06] border border-neutral-200/40 overflow-hidden"
              >
                <div className="px-4 py-3.5 border-b border-neutral-100 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-neutral-900">Subsystems</h3>
                  <button onClick={() => setActiveModal(null)} className="text-neutral-400 hover:text-neutral-600 text-sm">✕</button>
                </div>
                <div className="px-2 py-2 space-y-1 max-h-[320px] overflow-y-auto">
                  {[
                    { name: "Revenue Stream", color: "#0d9488", count: 5 },
                    { name: "Cost Structure", color: "#e07070", count: 4 },
                    { name: "Growth Drivers", color: "#4facfe", count: 3 },
                  ].map((sub) => (
                    <button
                      key={sub.name}
                      className="flex w-full items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-neutral-50 transition-colors text-left"
                    >
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: sub.color }} />
                      <span className="text-sm text-neutral-700 font-medium flex-1 truncate">{sub.name}</span>
                      <span className="text-[10px] text-neutral-400 tabular-nums">{sub.count}</span>
                    </button>
                  ))}
                </div>
                <div className="px-4 py-3 border-t border-neutral-100">
                  <button className="w-full flex items-center justify-center gap-1.5 h-9 rounded-xl border border-dashed border-neutral-200 text-xs text-neutral-400 hover:bg-neutral-50 hover:border-neutral-300 transition-colors">
                    <Plus className="h-3.5 w-3.5" /> New Subsystem
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </Portal>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE LAYOUT
   ═══════════════════════════════════════════════════════════════ */

export default function DemoPage() {
  // Impact card selections
  const [selectedImpacts, setSelectedImpacts] = useState<Set<string>>(new Set());
  // Node selections & colors
  const [selectedNodes, setSelectedNodes] = useState<Set<string>>(new Set());
  const [nodeColors, setNodeColors] = useState<NodeColorConfig>(DEFAULT_NODE_COLORS);
  // Scenario card selections
  const [scenPointA, setScenPointA] = useState<number | null>(2025);
  const [scenPointB, setScenPointB] = useState<number | null>(2027);
  // Simulation selections
  const [selectedSim, setSelectedSim] = useState<string>("s1");

  const handleScenYear = (year: number) => {
    if (scenPointA === year) { setScenPointA(null); return; }
    if (scenPointB === year) { setScenPointB(null); return; }
    if (!scenPointA) { setScenPointA(year); return; }
    if (!scenPointB) { setScenPointB(year); return; }
    setScenPointA(scenPointB);
    setScenPointB(year);
  };

  return (
    <div className="p-8 lg:p-12 min-h-[100dvh] max-w-7xl mx-auto space-y-16">
      {/* ═══ Header ═══ */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
          Glass Teal Design System
        </h1>
        <p className="mt-1.5 text-sm text-neutral-400 max-w-2xl">
          Comprehensive validation page. Every component below uses the Glass Teal pattern: subsystem gradient background, dark overlay, white text hierarchy. Click cards to test selection states. Stress tests validate truncation, extreme values, and empty states.
        </p>
        {/* Color legend — default node colors: black, clear, teal */}
        <div className="flex items-center gap-6 mt-4 pb-4 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: "#171717" }} />
            <span className="text-[11px] font-medium text-neutral-500">Root (black)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded border border-neutral-200" style={{ backgroundColor: "#f5f5f5" }} />
            <span className="text-[11px] font-medium text-neutral-500">Variable (clear)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded" style={{ backgroundColor: "#14b8a6" }} />
            <span className="text-[11px] font-medium text-neutral-500">Constant (teal)</span>
          </div>
        </div>
      </div>

      {/* ═══════════ 1. IMPACT CARDS ═══════════ */}
      <section>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">1. Impact Cards</h2>
        <p className="text-xs text-neutral-400 mb-8 max-w-2xl">
          Glass Teal cards for driver impact analysis. 6 data slots: name, impact value (compact), progress bar, old→new values, percentage. Color from subsystem. Cards with zero impact are filtered out.
        </p>

        <ImpactCardGrid
          title="Normal Data"
          subtitle="Mixed positive/negative impacts with typical values"
          items={IMPACT_NORMAL}
        />

        <ImpactCardGrid
          title="Long Names — Truncation Test"
          subtitle="Very long node names that must truncate gracefully within the card width"
          items={IMPACT_LONG_NAMES}
        />

        <ImpactCardGrid
          title="Extreme Values"
          subtitle="Very large (45.8M) and very small (0.03) impacts in the same grid. Verify bar scaling and compact formatting."
          items={IMPACT_EXTREME}
        />

        <ImpactCardGrid
          title="All-Zero Scenario — Empty State"
          subtitle="When all impacts are zero, show a graceful empty state instead of blank space"
          items={IMPACT_ALL_ZERO}
          emptyMessage="No meaningful impact — both points have identical values."
        />
      </section>

      {/* ═══════════ 2. NODE CARDS ═══════════ */}
      <section>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">2. Node Cards (Financial Tree)</h2>
        <p className="text-xs text-neutral-400 mb-6 max-w-2xl">
          Glass gradient using project-defined colors. Colors are fully customizable — use the pickers below to see how they adapt. Role badges: Driver (cyan), Derived (purple), Assumption (teal). Core nodes are larger.
        </p>

        {/* Color configuration panel */}
        <div className="rounded-xl border border-neutral-200/60 bg-neutral-50/50 p-4 mb-8 max-w-xl">
          <h4 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-3">Project Color Settings</h4>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2">
              <input
                type="color"
                value={nodeColors.root}
                onChange={(e) => setNodeColors((prev) => ({ ...prev, root: e.target.value }))}
                className="w-7 h-7 rounded-lg border border-neutral-200 cursor-pointer"
              />
              <span className="text-xs text-neutral-600">Root</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="color"
                value={nodeColors.variable}
                onChange={(e) => setNodeColors((prev) => ({ ...prev, variable: e.target.value }))}
                className="w-7 h-7 rounded-lg border border-neutral-200 cursor-pointer"
              />
              <span className="text-xs text-neutral-600">Variable</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="color"
                value={nodeColors.constant}
                onChange={(e) => setNodeColors((prev) => ({ ...prev, constant: e.target.value }))}
                className="w-7 h-7 rounded-lg border border-neutral-200 cursor-pointer"
              />
              <span className="text-xs text-neutral-600">Constant</span>
            </label>
            <button
              className="text-[10px] text-neutral-400 hover:text-neutral-600 underline transition-colors ml-2"
              onClick={() => setNodeColors(DEFAULT_NODE_COLORS)}
            >
              Reset defaults
            </button>
          </div>
        </div>

        <div className="mb-10">
          <h4 className="text-sm font-bold text-neutral-900 mb-1">Normal Nodes</h4>
          <p className="text-xs text-neutral-400 mb-4">All types, roles, and badge combinations. Click to select.</p>
          <div className="flex flex-wrap items-center gap-4">
            {NODES_NORMAL.map((node) => (
              <GlassGradientNode
                key={node.label}
                node={node}
                colors={nodeColors}
                selected={selectedNodes.has(node.label)}
                onClick={() => {
                  setSelectedNodes((prev) => {
                    const next = new Set(prev);
                    if (next.has(node.label)) next.delete(node.label);
                    else next.add(node.label);
                    return next;
                  });
                }}
              />
            ))}
          </div>
          {/* Role badge legend — all unified dark background */}
          <div className="flex items-center gap-5 mt-4">
            {[
              { icon: <Sliders className="h-2.5 w-2.5 text-white" />, label: "Driver" },
              { icon: <TrendingUp className="h-2.5 w-2.5 text-white" />, label: "Derived" },
              { icon: <Globe className="h-2.5 w-2.5 text-white" />, label: "Assumption" },
              { icon: <Crown className="h-3 w-3 text-white" />, label: "Core Node", large: true },
              { icon: <ArrowRight className="h-2.5 w-2.5 text-white" />, label: "External Source" },
            ].map((b) => (
              <div key={b.label} className="flex items-center gap-1.5">
                <div
                  className={cn(
                    "rounded-md flex items-center justify-center",
                    b.large ? "w-5 h-5" : "w-4 h-4"
                  )}
                  style={{ backgroundColor: BADGE_BG, boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }}
                >
                  {b.icon}
                </div>
                <span className="text-[10px] text-neutral-400">{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-10">
          <h4 className="text-sm font-bold text-neutral-900 mb-1">Stressed Nodes — Long Names & Extreme Values</h4>
          <p className="text-xs text-neutral-400 mb-4">Tests truncation in 168px width and large number formatting.</p>
          <div className="flex flex-wrap items-center gap-4">
            {NODES_STRESSED.map((node) => (
              <GlassGradientNode
                key={node.label}
                node={node}
                colors={nodeColors}
                selected={selectedNodes.has(node.label)}
                onClick={() => {
                  setSelectedNodes((prev) => {
                    const next = new Set(prev);
                    if (next.has(node.label)) next.delete(node.label);
                    else next.add(node.label);
                    return next;
                  });
                }}
              />
            ))}
          </div>
        </div>

        {/* Floating toolbar demo */}
        <div className="mb-10">
          <h4 className="text-sm font-bold text-neutral-900 mb-1">Hover Toolbar (Ontology Menu)</h4>
          <p className="text-xs text-neutral-400 mb-4">Hover over any node to reveal the floating action toolbar. The &quot;Total Costs&quot; node shows the hidden-children count badge (3).</p>
          <div className="flex flex-wrap items-center gap-6 pt-4">
            {NODES_NORMAL.slice(0, 5).map((node) => (
              <GlassGradientNode
                key={`toolbar-${node.label}`}
                node={node}
                colors={nodeColors}
                selected={selectedNodes.has(`toolbar-${node.label}`)}
                onClick={() => {
                  setSelectedNodes((prev) => {
                    const next = new Set(prev);
                    const key = `toolbar-${node.label}`;
                    if (next.has(key)) next.delete(key);
                    else next.add(key);
                    return next;
                  });
                }}
                showToolbar
              />
            ))}
          </div>
        </div>

        {/* Preset color themes to quickly try different palettes */}
        <div className="mb-10">
          <h4 className="text-sm font-bold text-neutral-900 mb-1">Color Preset Gallery</h4>
          <p className="text-xs text-neutral-400 mb-4">Quick presets to test how nodes look with different user color choices.</p>
          <div className="flex flex-wrap gap-3 mb-6">
            {[
              { label: "Default", root: "#171717", variable: "#f5f5f5", constant: "#14b8a6" },
              { label: "Blue Accent", root: "#171717", variable: "#f5f5f5", constant: "#3b82f6" },
              { label: "All Dark", root: "#171717", variable: "#404040", constant: "#0d9488" },
              { label: "Corporate", root: "#1e293b", variable: "#e2e8f0", constant: "#6366f1" },
              { label: "Warm", root: "#292524", variable: "#fafaf9", constant: "#f59e0b" },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => setNodeColors({ root: preset.root, variable: preset.variable, constant: preset.constant })}
                className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-600 hover:border-neutral-300 hover:shadow-sm transition-all"
              >
                <span className="flex gap-1">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.root }} />
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.variable }} />
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.constant }} />
                </span>
                {preset.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {NODES_NORMAL.slice(0, 4).map((node) => (
              <GlassGradientNode
                key={`preset-${node.label}`}
                node={node}
                colors={nodeColors}
                selected={false}
                onClick={() => {}}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ 3. SCENARIO CARDS (on-brand white) ═══════════ */}
      <section>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">3. Scenario Cards</h2>
        <p className="text-xs text-neutral-400 mb-6 max-w-2xl">
          On-brand white cards with teal-tinted bars. Click bars to set Point A (dark teal) and Point B (light teal). Hover shows value.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl">
          <ScenarioCard
            name="Optimistic"
            data={SCENERY_DATA}
            pointA={scenPointA}
            pointB={scenPointB}
            onSelectYear={handleScenYear}
          />
          <ScenarioCard
            name="Base Case"
            data={SCENERY_DATA.map(d => ({ ...d, value: Math.round(d.value * 0.85) }))}
            pointA={scenPointA}
            pointB={scenPointB}
            onSelectYear={handleScenYear}
          />
          <ScenarioCard
            name="Pessimistic with Very Long Scenario Name That Truncates"
            data={SCENERY_DATA.map(d => ({ ...d, value: Math.round(d.value * 0.6) }))}
            pointA={scenPointA}
            pointB={scenPointB}
            onSelectYear={handleScenYear}
          />
        </div>
      </section>

      {/* ═══════════ 4. ASSUMPTION CARDS (on-brand + hover detail) ═══════════ */}
      <section>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">4. Assumption Cards</h2>
        <p className="text-xs text-neutral-400 mb-6 max-w-2xl">
          On-brand white cards with compact summary. Hover to reveal full detail popover (dark glassmorphism panel). This is the system&apos;s common interaction language.
        </p>

        <h4 className="text-sm font-bold text-neutral-900 mb-4">Standalone Cards (hover for detail)</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-5xl mb-10">
          {ASSUMPTIONS.map((a) => (
            <AssumptionCardOnBrand key={a.id} assumption={a} />
          ))}
        </div>

        <h4 className="text-sm font-bold text-neutral-900 mb-4">Panel (collapsible group)</h4>
        <div className="max-w-5xl">
          <AssumptionPanelOnBrand assumptions={ASSUMPTIONS} />
        </div>
      </section>

      {/* ═══════════ 5. SIMULATION CARDS ═══════════ */}
      <section>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">5. Simulation Cards</h2>
        <p className="text-xs text-neutral-400 mb-6 max-w-2xl">
          Cover-style cards with gradient background. Shows steps, scenery, year, execution time. Strategy profile badge when applicable. Long name truncation test on card #2.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl">
          {SIMULATIONS.map((sim) => (
            <GlassTealSimulationCard
              key={sim.id}
              sim={sim}
              selected={selectedSim === sim.id}
              onClick={() => setSelectedSim(sim.id)}
            />
          ))}
        </div>
      </section>

      {/* ═══════════ 6. RISK METRICS CARD (on-brand white) ═══════════ */}
      <section>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">6. Risk Metrics Card</h2>
        <p className="text-xs text-neutral-400 mb-6 max-w-2xl">
          On-brand white card. Data-dense expandable with metric grid, badges, and tooltips. Click &quot;More&quot; to expand.
        </p>

        <div className="max-w-5xl">
          <RiskMetricsOnBrand metrics={RISK_METRICS} />
        </div>
      </section>

      {/* ═══════════ 7. SIDE-BY-SIDE COMPARISON ═══════════ */}
      <section>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">7. Color Variants</h2>
        <p className="text-xs text-neutral-400 mb-6 max-w-2xl">
          Same impact card rendered with different subsystem colors to verify consistency across the palette.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-w-6xl">
          {[
            { color: "#0d9488", name: "Teal" },
            { color: "#4facfe", name: "Blue" },
            { color: "#e07070", name: "Red" },
            { color: "#f59e0b", name: "Amber" },
            { color: "#7c3aed", name: "Purple" },
            { color: "#0891b2", name: "Cyan" },
            { color: "#64748b", name: "Slate (default)" },
            { color: "#171717", name: "Dark" },
          ].map(({ color, name }) => (
            <GlassTealImpactCard
              key={name}
              item={{
                id: name,
                name: `${name} Subsystem`,
                impact: 5200,
                percentage: 17.3,
                oldValue: 30000,
                newValue: 35200,
                subsystemColor: color,
                subsystemName: name,
              }}
              maxAbsImpact={5200}
              selected={false}
              onClick={() => {}}
            />
          ))}
        </div>
      </section>

      {/* ═══════════ 8. MODALS / DIALOGS ═══════════ */}
      <section>
        <h2 className="text-xl font-bold text-neutral-900 mb-2">8. Modals &amp; Dialogs</h2>
        <p className="text-xs text-neutral-400 mb-6 max-w-2xl">
          Dialog patterns matching the build page. White background, rounded-2xl, shadow-2xl, backdrop blur. Click buttons to preview.
        </p>

        <ModalDemoSection />
      </section>

      {/* ═══════════ 9. DENSITY TEST ═══════════ */}
      <section className="pb-20">
        <h2 className="text-xl font-bold text-neutral-900 mb-2">8. Density Test — Many Cards</h2>
        <p className="text-xs text-neutral-400 mb-6 max-w-2xl">
          16 impact cards in a 4-column grid to verify the layout stays dense and readable at high volume.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-w-6xl">
          {Array.from({ length: 16 }, (_, i) => {
            const pos = i % 3 !== 2;
            const impact = pos ? (800 + i * 400) : -(600 + i * 300);
            return (
              <GlassTealImpactCard
                key={i}
                item={{
                  id: `d${i}`,
                  name: `Driver ${i + 1}${i === 7 ? " (With Extra Long Name To Test)" : ""}`,
                  impact,
                  percentage: (impact / 30000) * 100,
                  oldValue: 30000,
                  newValue: 30000 + impact,
                  subsystemColor: i % 3 === 0 ? "#0d9488" : i % 3 === 1 ? "#4facfe" : "#e07070",
                  subsystemName: i % 3 === 0 ? "Revenue" : i % 3 === 1 ? "Growth" : "Costs",
                }}
                maxAbsImpact={800 + 15 * 400}
                selected={false}
                onClick={() => {}}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
