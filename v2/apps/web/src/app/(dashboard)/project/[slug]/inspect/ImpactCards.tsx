"use client";

import { useMemo, useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer, staggerItem, spring } from "@/lib/motion";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { EnrichedImpact, SubsystemInfo } from "@/hooks/use-impact-analysis";

/* ── Types ── */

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

/* ── Formatters ── */

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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

/* ── Default gradient for cards without a subsystem color ── */
const DEFAULT_COLOR = "#94a3b8";

function cardGradient(color: string) {
  return `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`;
}

/* ═══════════════════════════════════════════════════════════════
   Glass Teal Hover Popover
   Dark glassmorphism panel matching the card aesthetic.
   ═══════════════════════════════════════════════════════════════ */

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
  const color = item.subsystemColor ?? DEFAULT_COLOR;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 4 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="fixed z-[100] pointer-events-none"
      style={{
        top: anchorRect.top - 8,
        left: anchorRect.right + 10,
        transform: "translateY(-100%)",
        maxWidth: 300,
      }}
    >
      <div
        className="rounded-2xl overflow-hidden shadow-xl shadow-black/20 backdrop-blur-xl border border-white/10"
        style={{ background: `linear-gradient(160deg, ${color}ee, ${color}bb)` }}
      >
        <div className="relative">
          {/* Dark overlay for readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/40 pointer-events-none" />

          <div className="relative px-4 py-3.5">
            {/* Name + description */}
            <p className="text-[12px] font-bold text-white leading-snug drop-shadow-sm">
              {item.name}
            </p>
            {item.description && item.description !== item.name && (
              <p className="text-[11px] text-white/50 mt-0.5 leading-snug">
                {item.description}
              </p>
            )}

            {/* Subsystem badge */}
            {item.subsystemName && (
              <span className="inline-block text-[9px] font-bold text-white/40 uppercase tracking-widest mt-1.5">
                {item.subsystemName}
              </span>
            )}

            {/* Values */}
            <div className="mt-3 pt-3 border-t border-white/10">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[9px] font-medium text-white/40 uppercase tracking-wider mb-0.5">
                    {labelA ?? "Point A"}
                  </p>
                  <p className="text-[12px] font-bold tabular-nums text-white/80 font-mono">
                    {fmt(item.oldValue)}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-medium text-white/40 uppercase tracking-wider mb-0.5">
                    {labelB ?? "Point B"}
                  </p>
                  <p className="text-[12px] font-bold tabular-nums text-white/80 font-mono">
                    {fmt(item.newValue)}
                  </p>
                </div>
              </div>
            </div>

            {/* Impact */}
            <div className="mt-3 pt-3 border-t border-white/10">
              <p className="text-[9px] font-medium text-white/40 uppercase tracking-wider mb-0.5">
                Impact on Total
              </p>
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-bold tabular-nums text-white drop-shadow-sm">
                  {isPositive ? "+" : ""}
                  {fmt(item.impact)} €
                </span>
                <span className="text-[11px] font-semibold tabular-nums text-white/60">
                  ({item.percentage >= 0 ? "+" : ""}
                  {item.percentage.toFixed(1)}%)
                </span>
              </div>
            </div>

            {/* Formula */}
            {item.formulaHuman && (
              <div className="mt-3 pt-3 border-t border-white/10">
                <p className="text-[9px] font-medium text-white/40 uppercase tracking-wider mb-0.5">
                  Formula
                </p>
                <p className="text-[11px] font-mono text-white/60 leading-snug break-all">
                  {item.formulaHuman}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Glass Teal Impact Card
   Subsystem gradient bg, white text, dark bottom overlay.
   ═══════════════════════════════════════════════════════════════ */

function GlassTealCard({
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
  const barWidth = Math.min((Math.abs(item.impact) / maxAbsImpact) * 100, 100);
  const color = item.subsystemColor ?? DEFAULT_COLOR;

  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);

  const handleMouseEnter = useCallback(() => {
    if (cardRef.current) setAnchorRect(cardRef.current.getBoundingClientRect());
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
          "relative cursor-pointer rounded-2xl overflow-hidden transition-all duration-300",
          "hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/15",
          isSelected && "ring-2 ring-white/50 ring-offset-2 ring-offset-neutral-100"
        )}
        style={{ background: cardGradient(color) }}
      >
        {/* Dark bottom overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />

        <div className="relative px-4 py-3.5">
          {/* Row 1: Name + impact */}
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <span className="text-[12px] font-semibold text-white/90 truncate">
              {item.name}
            </span>
            <span className="text-[13px] font-bold tabular-nums text-white whitespace-nowrap">
              {isPositive ? "+" : ""}
              {fmtCompact(item.impact)} €
            </span>
          </div>

          {/* Row 2: Bar */}
          <div className="relative h-1 rounded-full bg-white/20 overflow-hidden mb-2">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-white/70"
              initial={{ width: 0 }}
              animate={{ width: `${barWidth}%` }}
              transition={{ ...spring.default, delay: 0.1 }}
            />
          </div>

          {/* Row 3: Old → New + % */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-white/50 tabular-nums">
              {fmt(item.oldValue)} → {fmt(item.newValue)}
            </span>
            <span className="text-[10px] font-bold text-white/70 tabular-nums">
              {isPositive ? "+" : ""}
              {item.percentage.toFixed(1)}%
            </span>
          </div>
        </div>
      </motion.div>

      {/* Hover popover */}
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

/* ═══════════════════════════════════════════════════════════════
   Subsystem Group Header
   ═══════════════════════════════════════════════════════════════ */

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
      className="flex items-center gap-2.5 w-full group py-1.5"
    >
      <span
        className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-offset-1"
        style={{
          backgroundColor: subsystem.color,
          '--tw-ring-color': `${subsystem.color}30`,
        } as React.CSSProperties}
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

/* ── Tier Header ── */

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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-w-6xl">
      {items.map((item) => (
        <GlassTealCard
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

/* ═══════════════════════════════════════════════════════════════
   Main Component
   ═══════════════════════════════════════════════════════════════ */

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

  const groupByTier = (items: EnrichedImpact[]) => {
    const map = new Map<number, EnrichedImpact[]>();
    for (const item of items) {
      if (!map.has(item.tier)) map.set(item.tier, []);
      map.get(item.tier)!.push(item);
    }
    return [...map.entries()].sort(([a], [b]) => a - b);
  };

  if (filteredImpacts.length === 0) return null;

  const useSubsystemGrouping = subsystemGroups.length > 0;

  return (
    <motion.div
      className="space-y-5"
      variants={staggerContainer(0.03)}
      initial="hidden"
      animate="visible"
    >
      {useSubsystemGrouping ? (
        <>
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

          {ungrouped.length > 0 && (
            <div>
              <div className="flex items-center gap-2.5 py-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-neutral-400" />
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
