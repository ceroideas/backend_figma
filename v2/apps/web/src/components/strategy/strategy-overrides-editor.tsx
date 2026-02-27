"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Plus } from "lucide-react";
import { NodeSelector } from "@/components/shared/node-selector";

export interface OverrideRow {
  nodeId: string;
  nodeName: string;
  changeType: "absolute" | "percentage" | "override";
  changeValue: number;
  rationale: string;
  baseValue?: number;
}

interface StrategyOverridesEditorProps {
  overrides: OverrideRow[];
  onChange: (overrides: OverrideRow[]) => void;
  availableNodes: Array<{
    id: string;
    name: string;
    unit: string | null;
    sceneryValue?: number;
  }>;
}

function computeNewValue(
  base: number,
  changeType: "absolute" | "percentage" | "override",
  changeValue: number
): number {
  switch (changeType) {
    case "absolute":
      return base + changeValue;
    case "percentage":
      return base * (1 + changeValue / 100);
    case "override":
      return changeValue;
  }
}

function formatPreview(
  base: number | undefined,
  changeType: "absolute" | "percentage" | "override",
  changeValue: number
): string {
  if (base === undefined) return "N/A";
  const newVal = computeNewValue(base, changeType, changeValue);
  const fmt = (v: number) =>
    v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (changeType === "absolute") {
    const sign = changeValue >= 0 ? "+" : "";
    return `${fmt(base)} \u2192 ${fmt(newVal)} (${sign}${fmt(changeValue)})`;
  }
  if (changeType === "percentage") {
    const sign = changeValue >= 0 ? "+" : "";
    return `${fmt(base)} \u2192 ${fmt(newVal)} (${sign}${changeValue}%)`;
  }
  return `${fmt(base)} \u2192 ${fmt(newVal)}`;
}

export function StrategyOverridesEditor({
  overrides,
  onChange,
  availableNodes,
}: StrategyOverridesEditorProps) {
  const usedNodeIds = new Set(overrides.map((o) => o.nodeId));

  const addNode = (node: (typeof availableNodes)[0]) => {
    onChange([
      ...overrides,
      {
        nodeId: node.id,
        nodeName: node.name,
        changeType: "absolute",
        changeValue: 0,
        rationale: "",
        baseValue: node.sceneryValue,
      },
    ]);
  };

  const updateOverride = (idx: number, patch: Partial<OverrideRow>) => {
    const next = [...overrides];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  };

  const removeOverride = (idx: number) => {
    onChange(overrides.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      {/* Add node control */}
      <NodeSelector
        nodes={availableNodes.map((n) => ({
          id: n.id,
          name: n.name,
          type: "CONSTANT" as const,
          value: n.sceneryValue,
          unit: n.unit,
        }))}
        value={[]}
        onChange={([id]) => {
          if (id) {
            const node = availableNodes.find((n) => n.id === id);
            if (node) addNode(node);
          }
        }}
        mode="single"
        excludeIds={[...usedNodeIds]}
        showValues
        placeholder="Add a node..."
        compact
      />

      {/* Overrides table */}
      {overrides.length === 0 ? (
        <div className="text-center py-8 text-neutral-400 text-sm">
          No overrides yet. Add nodes above to define strategy changes.
        </div>
      ) : (
        <div className="space-y-2">
          {overrides.map((row, idx) => (
            <div
              key={row.nodeId}
              className="rounded-lg border border-neutral-200/60 bg-white p-3 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-neutral-800">
                  {row.nodeName}
                </span>
                <button
                  onClick={() => removeOverride(idx)}
                  className="text-neutral-400 hover:text-red-500 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-[1fr_1fr] gap-2">
                <select
                  value={row.changeType}
                  onChange={(e) =>
                    updateOverride(idx, {
                      changeType: e.target.value as OverrideRow["changeType"],
                    })
                  }
                  className="text-xs border border-neutral-200 rounded-md px-2 py-1.5 bg-white"
                >
                  <option value="absolute">Absolute (+/-)</option>
                  <option value="percentage">Percentage (%)</option>
                  <option value="override">Override</option>
                </select>
                <Input
                  type="number"
                  value={row.changeValue}
                  onChange={(e) =>
                    updateOverride(idx, {
                      changeValue: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="h-7 text-xs"
                  step="any"
                />
              </div>
              <div className="text-xs text-neutral-500 tabular-nums font-mono">
                {formatPreview(row.baseValue, row.changeType, row.changeValue)}
              </div>
              <Input
                value={row.rationale}
                onChange={(e) => updateOverride(idx, { rationale: e.target.value })}
                placeholder="Rationale (optional)"
                className="h-7 text-xs"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
