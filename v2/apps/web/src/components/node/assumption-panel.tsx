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
}

export function AssumptionPanel({ nodes, activeNodeIds }: AssumptionPanelProps) {
  const [expanded, setExpanded] = useState(false);

  const displayNodes = activeNodeIds
    ? nodes.filter((n) => activeNodeIds.includes(n.id))
    : nodes.filter((n) => n.type === "CONSTANT");

  if (displayNodes.length === 0) return null;

  const documented = displayNodes.filter(
    (n) => n.assumptionSource || n.assumptionOwner || n.fitMethod || n.assumptionNotes
  ).length;

  return (
    <div className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between w-full px-5 py-4 text-left"
      >
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-neutral-400" />
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
            Assumptions
          </span>
          <span className="text-[10px] text-neutral-400">
            {documented}/{displayNodes.length} documented
          </span>
        </div>
        {expanded ? (
          <ChevronDown className="h-4 w-4 text-neutral-400" />
        ) : (
          <ChevronRight className="h-4 w-4 text-neutral-400" />
        )}
      </button>
      {expanded && (
        <div className="px-5 pb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {displayNodes.map((node) => (
            <AssumptionCard key={node.id} node={node} />
          ))}
        </div>
      )}
    </div>
  );
}
