"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, ClipboardList } from "lucide-react";
import { AssumptionCard } from "./assumption-card";

interface AssumptionPanelProps {
  nodes: Array<{
    id: string;
    name: string;
    type: string;
    unit: string | null;
    distributionShape: unknown;
    assumptionSource: string | null;
    assumptionOwner: string | null;
    assumptionNotes: string | null;
    constraintMin: number | null;
    constraintMax: number | null;
    fitMethod: string | null;
    lastValidatedAt: string | Date | null;
  }>;
  activeNodeIds?: string[];
  color?: string;
}

/* Brand teal for the panel header */
const PANEL_GRADIENT =
  "linear-gradient(135deg, #0d9488 0%, #0d9488cc 100%)";

export function AssumptionPanel({ nodes, activeNodeIds, color }: AssumptionPanelProps) {
  const [expanded, setExpanded] = useState(false);

  const displayNodes = activeNodeIds
    ? nodes.filter((n) => activeNodeIds.includes(n.id))
    : nodes.filter((n) => n.type === "CONSTANT");

  if (displayNodes.length === 0) return null;

  const documented = displayNodes.filter(
    (n) => n.assumptionSource || n.assumptionOwner || n.fitMethod || n.assumptionNotes
  ).length;

  const baseColor = color ?? "#0d9488";
  const gradient = color
    ? `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`
    : PANEL_GRADIENT;

  return (
    <div className="rounded-2xl overflow-hidden shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="relative flex items-center justify-between w-full px-5 py-4 text-left overflow-hidden"
        style={{ background: gradient }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

        <div className="relative flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-white/60" />
          <span className="text-xs font-medium text-white/80 uppercase tracking-wider">
            Assumptions
          </span>
          <span className="text-[10px] text-white/50">
            {documented}/{displayNodes.length} documented
          </span>
        </div>
        <div className="relative">
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-white/60" />
          ) : (
            <ChevronRight className="h-4 w-4 text-white/60" />
          )}
        </div>
      </button>
      {expanded && (
        <div className="px-5 py-5 bg-neutral-50/80 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {displayNodes.map((node) => (
            <AssumptionCard key={node.id} node={node} color={baseColor} />
          ))}
        </div>
      )}
    </div>
  );
}
