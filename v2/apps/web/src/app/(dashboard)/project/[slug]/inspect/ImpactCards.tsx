"use client";

import { useMemo, useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer, staggerItem, spring } from "@/lib/motion";
import { Check, TrendingUp, TrendingDown, ChevronDown, ChevronRight } from "lucide-react";
import type { EnrichedImpact, SubsystemInfo } from "@/hooks/use-impact-analysis";

interface ImpactCardsProps {
  impacts: EnrichedImpact[];
  year1: number;
  year2: number;
  tier0Value: number;
  labelA?: string;
  labelB?: string;
  selectedIds?: Set<string>;
  onToggleSelect?: (nodeId: string) => void;
  subsystems?: SubsystemInfo[];
}

const fmt = (v: number) =>
  v.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const fmtCompact = (v: number) => {
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(v / 1_000).toFixed(1)}K`;
  return v.toFixed(0);
};

const TIER_LABELS: Record<number, string> = {
  1: "Direct Drivers",
  2: "Sub-Drivers",
  3: "Leaf Inputs",
};

/* ── Hover Detail Popover ── */

function HoverPopover({
  item,
  labelA,
  labelB,
  anchorRect,
}: {
  item: EnrichedImpact;
  labelA?: string;
  labelB?: string;
  anchorRect: DOMRect | null;
}) {
  if (!anchorRect) return null;

  const isPositive = item.impact >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: 4 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="fixed z-[100] pointer-events-none"
      style={{
        top: anchorRect.top - 8,
        left: anchorRect.right + 10,
        transform: "translateY(-100%)",
        maxWidth: 320,
      }}
    >
      <div className="rounded-xl border border-neutral-200 bg-white shadow-lg px-4 py-3.5 text-left">
        {/* Name + description */}
        <p className="text-xs font-bold text-neutral-900 leading-snug">
          {item.name}
        </p>
        {item.description && item.description !== item.name && (
          <p className="text-[11px] text-neutral-400 mt-0.5 leading-snug">
            {item.description}
          </p>
        )}

        {/* Subsystem badge */}
        {item.subsystemName && (
          <div className="flex items-center gap-1.5 mt-2">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: item.subsystemColor ?? "#94a3b8" }}
            />
            <span className="text-[10px] font-medium text-neutral-500">
              {item.subsystemName}
            </span>
          </div>
        )}

        {/* Values row */}
        <div className="mt-2.5 pt-2.5 border-t border-neutral-100">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-0.5">
                {labelA ?? "Point A"}
              </p>
              <p className="text-xs font-semibold tabular-nums text-neutral-700 font-mono">
                {fmt(item.oldValue)}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-0.5">
                {labelB ?? "Point B"}
              </p>
              <p className="text-xs font-semibold tabular-nums text-neutral-700 font-mono">
                {fmt(item.newValue)}
              </p>
            </div>
          </div>
        </div>

        {/* Impact */}
        <div className="mt-2.5 pt-2.5 border-t border-neutral-100">
          <p className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-0.5">
            Impact on Total
          </p>
          <div className="flex items-baseline gap-2">
            <span
              className={cn(
                "text-sm font-bold tabular-nums",
                isPositive ? "text-emerald-600" : "text-red-600"
              )}
            >
              {isPositive ? "+" : ""}
              {fmt(item.impact)}
            </span>
            <span
              className={cn(
                "text-[11px] font-semibold tabular-nums",
                isPositive ? "text-emerald-500" : "text-red-500"
              )}
            >
              ({item.percentage >= 0 ? "+" : ""}
              {item.percentage.toFixed(1)}%)
            </span>
          </div>
        </div>

        {/* Formula */}
        {item.formulaHuman && (
          <div className="mt-2.5 pt-2.5 border-t border-neutral-100">
            <p className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-0.5">
              Formula
            </p>
            <p className="text-[11px] font-mono text-neutral-600 leading-snug break-all">
              {item.formulaHuman}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ── Compact Impact Card ── */

function CompactCard({
  item,
  maxAbsImpact,
  selectable,
  isSelected,
  onToggle,
  labelA,
  labelB,
}: {
  item: EnrichedImpact;
  maxAbsImpact: number;
  selectable: boolean;
  isSelected: boolean;
  onToggle?: () => void;
  labelA?: string;
  labelB?: string;
}) {
  const isPositive = item.impact >= 0;
  const barWidth = Math.min(
    (Math.abs(item.impact) / maxAbsImpact) * 100,
    100
  );
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);

  const handleMouseEnter = useCallback(() => {
    if (cardRef.current) {
      setAnchorRect(cardRef.current.getBoundingClientRect());
    }
    setHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
  }, []);

  return (
    <>
      <motion.div
        ref={cardRef}
        variants={staggerItem}
        onClick={onToggle}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={cn(
          "group relative rounded-lg border overflow-hidden transition-all duration-150",
          selectable && "cursor-pointer",
          isSelected
            ? "border-neutral-900 bg-neutral-50 shadow-sm"
            : "border-neutral-200/60 bg-white hover:border-neutral-300 hover:shadow-sm"
        )}
      >
        {/* Color accent — top edge */}
        <div
          className={cn(
            "absolute top-0 inset-x-0 h-[2px]",
            isPositive ? "bg-positive" : "bg-negative"
          )}
        />

        <div className="px-3 pt-3 pb-2.5">
          {/* Row 1: checkbox + name + impact value inline */}
          <div className="flex items-center gap-2 mb-1.5">
            {selectable && (
              <div
                className={cn(
                  "w-4 h-4 rounded-[4px] border-[1.5px] flex items-center justify-center shrink-0 transition-all duration-150",
                  isSelected
                    ? "border-neutral-900 bg-neutral-900"
                    : "border-neutral-300 group-hover:border-neutral-400"
                )}
              >
                {isSelected && (
                  <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                )}
              </div>
            )}
            <h3 className="text-xs font-semibold text-neutral-900 leading-tight flex-1 min-w-0 truncate">
              {item.name}
            </h3>
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className={cn(
                  "text-sm font-bold tabular-nums tracking-tight",
                  isPositive ? "text-positive" : "text-negative"
                )}
              >
                {isPositive ? "+" : ""}
                {fmtCompact(item.impact)} €
              </span>
              <span
                className={cn(
                  "text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded-full",
                  isPositive
                    ? "bg-emerald-50 text-positive"
                    : "bg-red-50 text-negative"
                )}
              >
                {item.percentage >= 0 ? "+" : ""}
                {item.percentage.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Bar */}
          <div className="relative h-0.5 rounded-full bg-neutral-100 overflow-hidden mb-1.5">
            <motion.div
              className={cn(
                "absolute inset-y-0 left-0 rounded-full",
                isPositive ? "bg-positive" : "bg-negative"
              )}
              initial={{ width: 0 }}
              animate={{ width: `${barWidth}%` }}
              transition={{
                ...spring.default,
                delay: 0.1,
              }}
            />
          </div>

          {/* Old → New (compact) */}
          <div className="flex items-center justify-between text-[10px] text-neutral-400 tabular-nums">
            <span>{fmt(item.oldValue)}</span>
            <div className="flex items-center gap-1 text-neutral-300">
              {isPositive ? (
                <TrendingUp className="h-2.5 w-2.5" />
              ) : (
                <TrendingDown className="h-2.5 w-2.5" />
              )}
            </div>
            <span>{fmt(item.newValue)}</span>
          </div>
        </div>
      </motion.div>

      {/* Hover popover (portal-like via fixed positioning) */}
      <AnimatePresence>
        {hovered && (
          <HoverPopover
            item={item}
            labelA={labelA}
            labelB={labelB}
            anchorRect={anchorRect}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Subsystem Group Header ── */

function SubsystemGroupHeader({
  subsystem,
  impactSum,
  count,
  expanded,
  onToggle,
}: {
  subsystem: SubsystemInfo;
  impactSum: number;
  count: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const isPositive = impactSum >= 0;

  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-2.5 w-full group py-1"
    >
      <span
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: subsystem.color }}
      />
      <span className="text-[11px] font-bold text-neutral-900 uppercase tracking-widest">
        {subsystem.name}
      </span>
      {subsystem.coreNodeName && (
        <span className="text-[10px] text-neutral-400">
          ({subsystem.coreNodeName})
        </span>
      )}
      <div className="h-px flex-1 bg-neutral-100" />
      <span
        className={cn(
          "text-[11px] font-bold tabular-nums",
          isPositive ? "text-emerald-600" : "text-red-600"
        )}
      >
        {isPositive ? "+" : ""}
        {fmtCompact(impactSum)} €
      </span>
      <span className="text-[10px] text-neutral-400 tabular-nums">
        {count}
      </span>
      {expanded ? (
        <ChevronDown className="h-3 w-3 text-neutral-400 transition-transform" />
      ) : (
        <ChevronRight className="h-3 w-3 text-neutral-400 transition-transform" />
      )}
    </button>
  );
}

/* ── Tier Header (used within subsystem groups) ── */

function TierHeader({ tier, count }: { tier: number; count: number }) {
  return (
    <div className="flex items-center gap-2 mb-2 mt-3 first:mt-0">
      <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">
        T{tier}
      </span>
      <span className="text-[10px] text-neutral-400">
        {TIER_LABELS[tier] ?? `Level ${tier}`}
      </span>
      <div className="h-px flex-1 bg-neutral-50" />
      <span className="text-[10px] text-neutral-300 tabular-nums">{count}</span>
    </div>
  );
}

/* ── Cards Grid ── */

function CardsGrid({
  items,
  maxAbsImpact,
  selectable,
  selectedIds,
  onToggleSelect,
  labelA,
  labelB,
}: {
  items: EnrichedImpact[];
  maxAbsImpact: number;
  selectable: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (nodeId: string) => void;
  labelA?: string;
  labelB?: string;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
      {items.map((item) => (
        <CompactCard
          key={item.nodeId}
          item={item}
          maxAbsImpact={maxAbsImpact}
          selectable={selectable}
          isSelected={selectedIds?.has(item.nodeId) ?? false}
          onToggle={() => onToggleSelect?.(item.nodeId)}
          labelA={labelA}
          labelB={labelB}
        />
      ))}
    </div>
  );
}

/* ── Main Component ── */

export function ImpactCards({
  impacts,
  year1,
  year2,
  labelA,
  labelB,
  selectedIds,
  onToggleSelect,
  subsystems = [],
}: ImpactCardsProps) {
  const selectable = !!onToggleSelect;
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  // Compute from filtered impacts so the bar scale is correct
  const filteredImpacts = impacts.filter(
    (i) => Math.abs(i.impact) >= 0.01 || Math.abs(i.percentage) >= 0.01
  );

  const maxAbsImpact = Math.max(
    ...filteredImpacts.map((i) => Math.abs(i.impact)),
    1
  );

  const toggleGroup = useCallback((groupId: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }, []);

  // Build subsystem-grouped structure (using filtered impacts)
  const { subsystemGroups, ungrouped } = useMemo(() => {
    // Filter out zero-impact items before grouping
    const filtered = impacts.filter(
      (i) => Math.abs(i.impact) >= 0.01 || Math.abs(i.percentage) >= 0.01
    );

    const subMap = new Map<string, SubsystemInfo>();
    for (const s of subsystems) subMap.set(s.id, s);

    const grouped = new Map<string, EnrichedImpact[]>();
    const ungroupedItems: EnrichedImpact[] = [];

    for (const item of filtered) {
      if (item.subsystemId && subMap.has(item.subsystemId)) {
        if (!grouped.has(item.subsystemId)) grouped.set(item.subsystemId, []);
        grouped.get(item.subsystemId)!.push(item);
      } else {
        ungroupedItems.push(item);
      }
    }

    // Order subsystem groups by subsystems order, then by aggregate impact
    const subsystemGroups = [...grouped.entries()]
      .map(([subId, items]) => ({
        subsystem: subMap.get(subId)!,
        items,
        impactSum: items.reduce((s, i) => s + i.impact, 0),
      }))
      .sort((a, b) => {
        const aIdx = subsystems.findIndex((s) => s.id === a.subsystem.id);
        const bIdx = subsystems.findIndex((s) => s.id === b.subsystem.id);
        return aIdx - bIdx;
      });

    return { subsystemGroups, ungrouped: ungroupedItems };
  }, [impacts, subsystems]);

  // Group items by tier within a list
  const groupByTier = (items: EnrichedImpact[]) => {
    const map = new Map<number, EnrichedImpact[]>();
    for (const item of items) {
      if (!map.has(item.tier)) map.set(item.tier, []);
      map.get(item.tier)!.push(item);
    }
    return [...map.entries()].sort(([a], [b]) => a - b);
  };

  if (impacts.length === 0) return null;

  // If no subsystems exist, fall back to flat tier grouping
  const useSubsystemGrouping = subsystemGroups.length > 0;

  return (
    <motion.div
      className="space-y-4"
      variants={staggerContainer(0.03)}
      initial="hidden"
      animate="visible"
    >
      {useSubsystemGrouping ? (
        <>
          {/* Subsystem groups */}
          {subsystemGroups.map(({ subsystem, items, impactSum }) => {
            const expanded = !collapsedGroups.has(subsystem.id);
            const tierGroups = groupByTier(items);

            return (
              <div key={subsystem.id}>
                <SubsystemGroupHeader
                  subsystem={subsystem}
                  impactSum={impactSum}
                  count={items.length}
                  expanded={expanded}
                  onToggle={() => toggleGroup(subsystem.id)}
                />
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pt-2 pb-1">
                        {tierGroups.map(([tier, tierItems]) => (
                          <div key={tier}>
                            {tierGroups.length > 1 && (
                              <TierHeader tier={tier} count={tierItems.length} />
                            )}
                            <CardsGrid
                              items={tierItems}
                              maxAbsImpact={maxAbsImpact}
                              selectable={selectable}
                              selectedIds={selectedIds}
                              onToggleSelect={onToggleSelect}
                              labelA={labelA}
                              labelB={labelB}
                            />
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {/* Ungrouped nodes */}
          {ungrouped.length > 0 && (
            <div>
              <div className="flex items-center gap-2.5 py-1">
                <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-neutral-300" />
                <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-widest">
                  Ungrouped
                </span>
                <div className="h-px flex-1 bg-neutral-100" />
                <span className="text-[10px] text-neutral-400 tabular-nums">
                  {ungrouped.length}
                </span>
              </div>
              <div className="pt-2">
                {groupByTier(ungrouped).map(([tier, tierItems]) => (
                  <div key={tier}>
                    <TierHeader tier={tier} count={tierItems.length} />
                    <CardsGrid
                      items={tierItems}
                      maxAbsImpact={maxAbsImpact}
                      selectable={selectable}
                      selectedIds={selectedIds}
                      onToggleSelect={onToggleSelect}
                      labelA={labelA}
                      labelB={labelB}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Flat tier grouping (no subsystems) */
        groupByTier(filteredImpacts).map(([tier, items]) => (
          <div key={tier}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[11px] font-bold text-neutral-900 uppercase tracking-widest">
                Tier {tier}
              </span>
              <span className="text-[11px] text-neutral-400 tracking-wide">
                {TIER_LABELS[tier] ?? `Level ${tier}`}
              </span>
              <div className="h-px flex-1 bg-neutral-100" />
              <span className="text-[11px] font-medium text-neutral-300 tabular-nums">
                {items.length}
              </span>
            </div>
            <CardsGrid
              items={items}
              maxAbsImpact={maxAbsImpact}
              selectable={selectable}
              selectedIds={selectedIds}
              onToggleSelect={onToggleSelect}
              labelA={labelA}
              labelB={labelB}
            />
          </div>
        ))
      )}
    </motion.div>
  );
}
