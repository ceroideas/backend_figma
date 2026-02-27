"use client";

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { scaleFade, staggerContainer, staggerItem } from "@/lib/motion";

/* ── Types ── */

export interface NodeOption {
  id: string;
  name: string;
  type: "CONSTANT" | "VARIABLE";
  tier?: number;
  parentName?: string;
  value?: number;
  unit?: string | null;
  distributionShape?: string | null;
  meta?: Record<string, unknown>;
}

export interface NodeSelectorProps {
  nodes: NodeOption[];
  value: string[];
  onChange: (ids: string[]) => void;

  mode?: "single" | "multi";
  maxSelections?: number;

  placeholder?: string;
  filterTypes?: ("CONSTANT" | "VARIABLE")[];
  excludeIds?: string[];

  label?: string;
  showValues?: boolean;
  showDistribution?: boolean;
  showSelectAll?: boolean;
  compact?: boolean;
  className?: string;

  disabled?: boolean;
  autoFocus?: boolean;
}

/* ── Helpers ── */

const chipVariants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 320, damping: 22 },
  },
  exit: { opacity: 0, scale: 0.85, transition: { duration: 0.12 } },
};

function formatNodeValue(v: number | undefined): string {
  if (v === undefined) return "";
  return v.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const DIST_SHORT: Record<string, string> = {
  Normal: "N",
  Uniform: "U",
  Triangular: "T",
  PERT: "P",
  Lognormal: "LN",
  Exponential: "Exp",
  Poisson: "Poi",
  Binomial: "Bin",
  Geometric: "Geo",
  Beta: "B",
  Custom: "C",
};

/* ── Component ── */

export function NodeSelector({
  nodes,
  value,
  onChange,
  mode = "multi",
  maxSelections,
  placeholder = "Search nodes...",
  filterTypes,
  excludeIds,
  label,
  showValues = false,
  showDistribution = false,
  showSelectAll = false,
  compact = false,
  className,
  disabled = false,
  autoFocus = false,
}: NodeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlightIdx, setHighlightIdx] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // -- Derived data --

  const availableNodes = useMemo(() => {
    let list = nodes;
    if (filterTypes?.length) {
      list = list.filter((n) => filterTypes.includes(n.type));
    }
    if (excludeIds?.length) {
      const set = new Set(excludeIds);
      list = list.filter((n) => !set.has(n.id));
    }
    return list;
  }, [nodes, filterTypes, excludeIds]);

  const filteredNodes = useMemo(() => {
    if (!search.trim()) return availableNodes;
    const q = search.toLowerCase();
    return availableNodes.filter((n) => n.name.toLowerCase().includes(q));
  }, [availableNodes, search]);

  const selectedMap = useMemo(() => new Set(value), [value]);

  const selectedNodes = useMemo(
    () => value.map((id) => nodes.find((n) => n.id === id)).filter(Boolean) as NodeOption[],
    [value, nodes]
  );

  const isAllSelected =
    availableNodes.length > 0 && availableNodes.every((n) => selectedMap.has(n.id));

  // -- Click-outside --

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // -- Auto-focus --

  useEffect(() => {
    if (autoFocus && inputRef.current) inputRef.current.focus();
  }, [autoFocus]);

  // -- Reset highlight on filter change --

  useEffect(() => {
    setHighlightIdx(0);
  }, [search]);

  // -- Toggle logic --

  const toggle = useCallback(
    (nodeId: string) => {
      if (mode === "single") {
        onChange([nodeId]);
        setIsOpen(false);
        setSearch("");
        return;
      }
      // Multi mode
      if (selectedMap.has(nodeId)) {
        onChange(value.filter((id) => id !== nodeId));
      } else {
        if (maxSelections && value.length >= maxSelections) {
          // Rotate-oldest pattern
          onChange([...value.slice(1), nodeId]);
        } else {
          onChange([...value, nodeId]);
        }
      }
    },
    [mode, value, selectedMap, maxSelections, onChange]
  );

  const toggleAll = useCallback(() => {
    if (isAllSelected) {
      onChange([]);
    } else {
      onChange(availableNodes.map((n) => n.id));
    }
  }, [isAllSelected, availableNodes, onChange]);

  const removeChip = useCallback(
    (nodeId: string) => {
      onChange(value.filter((id) => id !== nodeId));
    },
    [value, onChange]
  );

  // -- Keyboard navigation --

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (!isOpen) {
        if (e.key === "ArrowDown" || e.key === "Enter") {
          e.preventDefault();
          setIsOpen(true);
        }
        return;
      }

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setHighlightIdx((prev) => Math.min(prev + 1, filteredNodes.length - 1));
          break;
        case "ArrowUp":
          e.preventDefault();
          setHighlightIdx((prev) => Math.max(prev - 1, 0));
          break;
        case "Enter":
          e.preventDefault();
          if (filteredNodes[highlightIdx]) {
            toggle(filteredNodes[highlightIdx].id);
          }
          break;
        case "Escape":
          e.preventDefault();
          setIsOpen(false);
          break;
        case "Backspace":
          if (!search && value.length > 0) {
            removeChip(value[value.length - 1]);
          }
          break;
      }
    },
    [isOpen, filteredNodes, highlightIdx, toggle, search, value, removeChip]
  );

  // -- Open handler --

  const openDropdown = useCallback(() => {
    if (disabled) return;
    setIsOpen(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [disabled]);

  // -- Render --

  const showChips = mode === "multi" && selectedNodes.length > 0;
  const chipLimit = compact ? 2 : 3;
  const visibleChips = showChips ? selectedNodes.slice(0, chipLimit) : [];
  const overflowCount = showChips ? Math.max(0, selectedNodes.length - chipLimit) : 0;

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {label && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs uppercase tracking-wider text-neutral-500 font-semibold">
            {label}
          </span>
          {showSelectAll && mode === "multi" && (
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs text-neutral-500 hover:text-neutral-700 transition-colors cursor-pointer"
            >
              {isAllSelected ? "Deselect all" : "Select all"}
            </button>
          )}
        </div>
      )}

      {/* ── Trigger area ── */}
      <div
        onClick={openDropdown}
        className={cn(
          "flex flex-wrap items-center gap-1.5 rounded-lg border bg-white px-2.5 transition-all cursor-text",
          compact ? "min-h-[32px] py-1" : "min-h-[38px] py-1.5",
          isOpen
            ? "border-neutral-400 ring-2 ring-neutral-200"
            : "border-neutral-200 hover:border-neutral-300",
          disabled && "opacity-50 pointer-events-none"
        )}
      >
        <AnimatePresence mode="popLayout">
          {visibleChips.map((node) => (
            <motion.span
              key={node.id}
              variants={chipVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              layout
              className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700 max-w-[140px]"
            >
              <span className="truncate">{node.name}</span>
              {showValues && node.value !== undefined && (
                <span className="text-neutral-400 shrink-0">
                  {formatNodeValue(node.value)}
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeChip(node.id);
                }}
                className="ml-0.5 text-neutral-400 hover:text-neutral-600 transition-colors shrink-0"
              >
                <X className="h-3 w-3" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>

        {overflowCount > 0 && (
          <span className="text-xs text-neutral-400 shrink-0">
            +{overflowCount} more
          </span>
        )}

        <input
          ref={inputRef}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => !disabled && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={selectedNodes.length === 0 ? placeholder : ""}
          disabled={disabled}
          className={cn(
            "flex-1 min-w-[60px] bg-transparent outline-none text-sm placeholder:text-neutral-400",
            compact && "text-xs"
          )}
        />

        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-neutral-400 shrink-0 transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </div>

      {/* ── Dropdown panel ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={scaleFade}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-neutral-200 rounded-xl shadow-lg overflow-hidden"
          >
            {/* Select All row (multi only) */}
            {showSelectAll && mode === "multi" && !search.trim() && (
              <button
                type="button"
                onClick={toggleAll}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50 border-b border-neutral-100 transition-colors"
              >
                <span
                  className={cn(
                    "h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-colors",
                    isAllSelected
                      ? "bg-neutral-900 border-neutral-900"
                      : "border-neutral-300"
                  )}
                >
                  {isAllSelected && <Check className="h-3 w-3 text-white" />}
                </span>
                {isAllSelected ? "Deselect all" : "Select all"}
                <span className="ml-auto text-neutral-400">{availableNodes.length}</span>
              </button>
            )}

            {/* Node list */}
            <motion.div
              variants={staggerContainer(0.02)}
              initial="hidden"
              animate="visible"
              className="max-h-64 overflow-auto py-1"
            >
              {filteredNodes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-neutral-400">
                  <Search className="h-5 w-5 mb-1.5" />
                  <span className="text-xs">No nodes match your search</span>
                </div>
              ) : (
                filteredNodes.map((node, idx) => {
                  const isSelected = selectedMap.has(node.id);
                  const isHighlighted = idx === highlightIdx;
                  const distLabel =
                    showDistribution && node.distributionShape
                      ? typeof node.distributionShape === "string"
                        ? DIST_SHORT[node.distributionShape] || node.distributionShape
                        : typeof node.distributionShape === "object" &&
                          node.distributionShape !== null &&
                          "type" in node.distributionShape
                        ? DIST_SHORT[
                            (node.distributionShape as { type: string }).type
                          ] || (node.distributionShape as { type: string }).type
                        : null
                      : null;

                  return (
                    <motion.button
                      key={node.id}
                      variants={staggerItem}
                      type="button"
                      onClick={() => toggle(node.id)}
                      onMouseEnter={() => setHighlightIdx(idx)}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors",
                        isHighlighted && "bg-neutral-50",
                        isSelected && "bg-teal-50/60"
                      )}
                    >
                      {/* Checkbox / Radio indicator */}
                      {mode === "multi" ? (
                        <span
                          className={cn(
                            "h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-colors",
                            isSelected
                              ? "bg-neutral-900 border-neutral-900"
                              : "border-neutral-300"
                          )}
                        >
                          {isSelected && <Check className="h-3 w-3 text-white" />}
                        </span>
                      ) : (
                        <span
                          className={cn(
                            "h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                            isSelected
                              ? "border-neutral-900"
                              : "border-neutral-300"
                          )}
                        >
                          {isSelected && (
                            <span className="h-2 w-2 rounded-full bg-neutral-900" />
                          )}
                        </span>
                      )}

                      {/* Node name */}
                      <span className="flex-1 text-left truncate text-neutral-800">
                        {node.name}
                      </span>

                      {/* Type badge */}
                      <span
                        className={cn(
                          "text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0",
                          node.type === "CONSTANT"
                            ? "bg-amber-50 text-amber-600"
                            : "bg-blue-50 text-blue-600"
                        )}
                      >
                        {node.type === "CONSTANT" ? "C" : "V"}
                      </span>

                      {/* Distribution badge */}
                      {distLabel && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500 font-mono shrink-0">
                          {distLabel}
                        </span>
                      )}

                      {/* Value */}
                      {showValues && node.value !== undefined && (
                        <span className="text-xs text-neutral-400 tabular-nums shrink-0">
                          {formatNodeValue(node.value)}
                        </span>
                      )}
                    </motion.button>
                  );
                })
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
