"use client";

import { Eye, EyeOff, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProjectNode {
  id: string;
  name: string;
  tier: number;
}

interface BranchVisibilityModalProps {
  open: boolean;
  projectNodes: ProjectNode[];
  hiddenNodes: Set<string>;
  tierLevels: number[];
  selectedTierLv: string;
  onTierChange: (tier: string) => void;
  onToggleBranch: (nodeId: string) => void;
  onClose: () => void;
}

export function BranchVisibilityModal({
  open,
  projectNodes,
  hiddenNodes,
  tierLevels,
  selectedTierLv,
  onTierChange,
  onToggleBranch,
  onClose,
}: BranchVisibilityModalProps) {
  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />
      <div className="fixed top-20 right-8 z-50 w-[340px] bg-white rounded-2xl shadow-xl border border-neutral-200/60 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-100">
          <h3 className="text-sm font-bold text-neutral-800">Branch visibility</h3>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-7 h-7 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4">
          <select
            value={selectedTierLv}
            onChange={(e) => onTierChange(e.target.value)}
            className="w-full rounded-xl border border-neutral-200/60 bg-neutral-50 px-3 py-2 text-xs text-neutral-600 focus:outline-none focus:ring-1 focus:ring-neutral-300 mb-3"
          >
            <option value="#">All tiers</option>
            {tierLevels.map((t) => (
              <option key={t} value={t}>Tier {t}</option>
            ))}
          </select>

          <div className="space-y-1 max-h-[320px] overflow-y-auto">
            {projectNodes.map((node) => {
              const isHidden = hiddenNodes.has(node.id);
              return (
                <button
                  key={node.id}
                  onClick={() => onToggleBranch(node.id)}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-2 rounded-xl transition-colors text-left",
                    isHidden
                      ? "bg-neutral-50 text-neutral-400"
                      : "hover:bg-neutral-50 text-neutral-700"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isHidden ? (
                      <EyeOff className="h-4 w-4 shrink-0 text-neutral-300" />
                    ) : (
                      <Eye className="h-4 w-4 shrink-0 text-neutral-400" />
                    )}
                    <span className="text-xs truncate">
                      {node.name}
                    </span>
                  </div>
                  <span className="shrink-0 ml-2 px-2 py-0.5 rounded-md bg-neutral-100 text-[10px] font-semibold text-neutral-500">
                    L{node.tier}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-3 border-t border-neutral-100">
          <button
            onClick={onClose}
            className="flex-1 h-8 rounded-xl border border-neutral-200/60 text-xs font-semibold text-neutral-600 hover:bg-neutral-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
}
