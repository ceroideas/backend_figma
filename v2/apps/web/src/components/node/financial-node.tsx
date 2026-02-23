"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { cn } from "@/lib/utils";
import { Plus, Pencil, EyeOff, Eye } from "lucide-react";

/**
 * - Node name
 * - Formatted value for selected scenery/year
 * - Floating button panel on click/hover: Add child, Edit, Hide
 * - Show button with hidden child count (if any children are hidden)
 * - CONSTANT nodes get lightened lineColor background
 * - VARIABLE nodes get white background with box-shadow
 */
interface FinancialNodeData {
  label: string;
  value: number;
  type: string;
  unit: string | null;
  tier: number;
  nodeId: number;
  selected: boolean;
  constantColor?: string;
  hiddenChildCount: number;
  onSelect: () => void;
  onAddChild: () => void;
  onEdit: () => void;
  onHide: () => void;
  onShow: () => void;
}

/**
 */
function lightenColor(rgb: string): string {
  const parts = rgb.split(",").map(Number);
  let [r, g, b] = parts;
  r = Math.min(Math.floor(r + (255 - r) * 0.8), 255);
  g = Math.min(Math.floor(g + (255 - g) * 0.8), 255);
  b = Math.min(Math.floor(b + (255 - b) * 0.8), 255);
  return `${r},${g},${b}`;
}

/**
 */
function formatValue(val: number): string {
  return val.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const FinancialNode = memo(function FinancialNode({
  data,
}: NodeProps & { data: FinancialNodeData }) {
  const isConstant = data.type === "CONSTANT";
  const bgStyle: React.CSSProperties = {};

  if (isConstant && data.constantColor) {
    const lightened = lightenColor(data.constantColor);
    bgStyle.backgroundColor = `rgb(${lightened})`;
    bgStyle.boxShadow = `0 0 0 1px rgb(${data.constantColor}) inset`;
  } else {
    bgStyle.backgroundColor = "#ffffff";
    bgStyle.boxShadow = "0 0 0 1px #e5e7eb inset";
  }

  return (
    <div
      className={cn(
        "relative group rounded-lg px-4 py-3 min-w-[160px] cursor-pointer transition-all",
        data.selected && "ring-2 ring-primary/40"
      )}
      style={bgStyle}
      onClick={data.onSelect}
    >
      <Handle type="target" position={Position.Left} className="!bg-[#8c64b1]" />

      <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <div className="flex items-center gap-1 bg-white rounded-xl shadow-lg px-2 py-1 border">
          <button
            className="p-1.5 rounded-full bg-[#000f55] text-white hover:bg-[#000f55]/80"
            onClick={(e) => {
              e.stopPropagation();
              data.onAddChild();
            }}
            title="Add child node"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            className="p-1.5 rounded-full bg-[#000f55] text-white hover:bg-[#000f55]/80"
            onClick={(e) => {
              e.stopPropagation();
              data.onEdit();
            }}
            title="Edit node"
          >
            <Pencil className="h-3 w-3" />
          </button>
          <button
            className="p-1.5 rounded-full bg-[#000f55] text-white hover:bg-[#000f55]/80"
            onClick={(e) => {
              e.stopPropagation();
              data.onHide();
            }}
            title="Hide branch"
          >
            <EyeOff className="h-3 w-3" />
          </button>
          {data.hiddenChildCount > 0 && (
            <button
              className="p-1.5 rounded-full bg-[#000f55] text-white hover:bg-[#000f55]/80 flex items-center gap-1"
              onClick={(e) => {
                e.stopPropagation();
                data.onShow();
              }}
              title="Show hidden children"
            >
              <span className="text-[10px] font-bold">
                {data.hiddenChildCount}
              </span>
              <Eye className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      <div className="text-center">
        <label className="text-sm font-medium truncate block max-w-[140px]">
          {data.label}
        </label>
        <div className="text-base font-bold tabular-nums mt-0.5">
          {formatValue(data.value)}
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!bg-[#8c64b1]" />
    </div>
  );
});
