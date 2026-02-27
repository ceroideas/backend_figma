"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { cn } from "@/lib/utils";
import { Plus, Pencil, EyeOff, Eye, ArrowRight, Crown, Sliders, TrendingUp, Globe } from "lucide-react";

interface FinancialNodeData {
  label: string;
  value: number;
  type: string;
  unit: string | null;
  tier: number;
  nodeId: string;
  selected: boolean;
  constantColor?: string;
  groupColor?: string;
  hiddenChildCount: number;
  isExternalSource?: boolean;
  isCoreNode?: boolean;
  role?: string | null;
  activeOntologyGlow?: boolean;
  onSelect: () => void;
  onAddChild: () => void;
  onEdit: () => void;
  onHide: () => void;
  onShow: () => void;
}

function formatValue(val: number): string {
  return val.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const FinancialNode = memo(function FinancialNode({
  data,
}: NodeProps & { data: FinancialNodeData }) {
  const isConstant = data.type === "CONSTANT";
  const isRoot = data.tier === 0;

  const bgStyle: React.CSSProperties = {};

  if (isRoot) {
    bgStyle.background = "linear-gradient(135deg, #171717 0%, #262626 100%)";
    bgStyle.borderColor = "#333333";
    bgStyle.boxShadow = "0 4px 24px rgba(0,0,0,0.18), 0 1px 3px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.06)";
  } else if (isConstant && data.constantColor) {
    const [r, g, b] = data.constantColor.split(",").map(Number);
    const lr = Math.floor(r + (255 - r) * 0.92);
    const lg = Math.floor(g + (255 - g) * 0.92);
    const lb = Math.floor(b + (255 - b) * 0.92);
    bgStyle.background = `linear-gradient(135deg, rgb(${lr},${lg},${lb}) 0%, rgb(${lr - 3},${lg - 3},${lb - 3}) 100%)`;
    bgStyle.borderColor = `rgba(${r},${g},${b}, 0.2)`;
    bgStyle.boxShadow = "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02), inset 0 1px 0 rgba(255,255,255,0.8)";
  } else {
    bgStyle.background = "linear-gradient(135deg, #ffffff 0%, #fafafa 100%)";
    bgStyle.borderColor = "#e5e5e5";
    bgStyle.boxShadow = "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02), inset 0 1px 0 rgba(255,255,255,0.9)";
  }

  // Group color indicator — refined left accent
  if (data.groupColor && !isRoot) {
    bgStyle.borderLeft = `3px solid ${data.groupColor}`;
  }

  // Active ontology glow — refined multi-layer
  if (data.activeOntologyGlow && data.groupColor) {
    bgStyle.boxShadow = `0 0 10px ${data.groupColor}20, 0 0 24px ${data.groupColor}10, 0 2px 6px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.7)`;
  }

  // Core node: larger size + premium glow
  const isCoreNode = data.isCoreNode && !isRoot;
  if (isCoreNode && data.groupColor) {
    bgStyle.boxShadow = `0 0 14px ${data.groupColor}25, 0 0 30px ${data.groupColor}12, 0 4px 12px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.7)`;
  }

  return (
    <div
      className={cn(
        "relative group flex items-center justify-center cursor-pointer",
        isCoreNode ? "w-[180px] h-[58px]" : "w-[160px] h-[52px]",
        isRoot ? "border-2 rounded-2xl" : "border rounded-xl",
        data.activeOntologyGlow && "ontology-glow",
        data.selected
          ? isRoot
            ? "ring-2 ring-neutral-400/40 ring-offset-2"
            : "ring-2 ring-teal-300/40 ring-offset-2"
          : ""
      )}
      style={{
        ...bgStyle,
        "--glow-color": data.groupColor ? `${data.groupColor}25` : undefined,
        transition: "all 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
      } as React.CSSProperties}
      onClick={data.onSelect}
    >
      {/* Invisible handles for edge routing */}
      <Handle
        type="target"
        position={Position.Left}
        className="!w-0 !h-0 !bg-transparent !border-0 !min-w-0 !min-h-0"
        isConnectable={false}
      />

      {/* Invisible bridge so mouse can travel from node to toolbar */}
      <div className="absolute -top-10 left-0 right-0 h-10 opacity-0" />

      {/* Hover action toolbar */}
      <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
        <div className="flex items-center gap-0.5 bg-neutral-900/95 backdrop-blur-md rounded-xl shadow-xl shadow-black/20 px-1.5 py-1 border border-white/[0.06]">
          <button
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/15 transition-colors"
            onClick={(e) => { e.stopPropagation(); data.onAddChild(); }}
            title="Add child node"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/15 transition-colors"
            onClick={(e) => { e.stopPropagation(); data.onEdit(); }}
            title="Edit node"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/15 transition-colors"
            onClick={(e) => { e.stopPropagation(); data.onHide(); }}
            title="Hide branch"
          >
            <EyeOff className="h-3.5 w-3.5" />
          </button>
          {data.hiddenChildCount > 0 && (
            <button
              className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/15 transition-colors flex items-center gap-1"
              onClick={(e) => { e.stopPropagation(); data.onShow(); }}
              title="Show hidden children"
            >
              <span className="text-[10px] font-bold">{data.hiddenChildCount}</span>
              <Eye className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Core node badge */}
      {isCoreNode && (
        <div
          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center z-10"
          style={{
            backgroundColor: data.groupColor ?? "#f59e0b",
            boxShadow: `0 2px 6px ${data.groupColor ?? "#f59e0b"}50, 0 1px 2px rgba(0,0,0,0.1)`,
          }}
          title="Core output node"
        >
          <Crown className="h-3 w-3 text-white drop-shadow-sm" />
        </div>
      )}

      {/* Content */}
      <div className="text-center">
        <div className={cn(
          "text-[10px] font-semibold uppercase tracking-wider truncate",
          isCoreNode ? "max-w-[160px]" : "max-w-[140px]",
          isRoot ? "text-white/60" : "text-neutral-400"
        )}>
          {data.label}
        </div>
        <div className={cn(
          "text-[15px] font-bold tabular-nums leading-snug mt-0.5",
          isRoot ? "text-white" : "text-neutral-900"
        )}>
          {formatValue(data.value)}
        </div>
      </div>

      {/* External source badge */}
      {data.isExternalSource && (
        <div
          className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center"
          style={{
            backgroundColor: data.groupColor ?? "#a3a3a3",
            boxShadow: `0 1px 4px ${data.groupColor ?? "#a3a3a3"}40`,
          }}
          title="Feeds into active subsystem"
        >
          <ArrowRight className="h-2.5 w-2.5 text-white drop-shadow-sm" />
        </div>
      )}

      {/* Role badge (driver, derived, assumption — not intermediate which is the default) */}
      {data.role === "driver" && !isRoot && (
        <div
          className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center z-10"
          style={{
            backgroundColor: "#0891b2",
            boxShadow: "0 1px 3px rgba(8,145,178,0.4)",
          }}
          title="Driver — user input"
        >
          <Sliders className="h-2.5 w-2.5 text-white" />
        </div>
      )}
      {data.role === "derived" && !isRoot && (
        <div
          className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center z-10"
          style={{
            backgroundColor: "#7c3aed",
            boxShadow: "0 1px 3px rgba(124,58,237,0.4)",
          }}
          title="Derived — inferred KPI"
        >
          <TrendingUp className="h-2.5 w-2.5 text-white" />
        </div>
      )}
      {data.role === "assumption" && !isRoot && (
        <div
          className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center z-10"
          style={{
            backgroundColor: "#0d9488",
            boxShadow: "0 1px 3px rgba(13,148,136,0.4)",
          }}
          title="Global assumption"
        >
          <Globe className="h-2.5 w-2.5 text-white" />
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="!w-0 !h-0 !bg-transparent !border-0 !min-w-0 !min-h-0"
        isConnectable={false}
      />
    </div>
  );
});
