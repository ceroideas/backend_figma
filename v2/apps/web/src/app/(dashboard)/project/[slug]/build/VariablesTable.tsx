"use client";

import { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Download,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface VariablesTableProps {
  nodes: Array<{
    id: string;
    name: string;
    tier: number;
    type: string;
    hiddenTable: boolean;
    sceneries: Array<{ years: unknown }>;
  }>;
  years: number[];
  currentYearIndex: number;
  selectedScenery: number;
  sceneryNames: string[];
  hiddenNodes: Set<string>;
  calculatedMap: Map<string, { name: string; years: Record<string, number | null> }[]>;
  onYearChange: (index: number) => void;
  onSceneryChange: (index: number) => void;
  onHideSelected: (ids: string[]) => void;
  onShowHidden: (ids: string[]) => void;
  onExportCsv: () => void;
}

function formatMonto(monto: number | null | undefined): string {
  return Number(monto ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function VariablesTable({
  nodes,
  years,
  currentYearIndex,
  selectedScenery,
  sceneryNames,
  hiddenNodes,
  calculatedMap,
  onYearChange,
  onSceneryChange,
  onHideSelected,
  onShowHidden,
  onExportCsv,
}: VariablesTableProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const [selectedHidden, setSelectedHidden] = useState<string[]>(() =>
    nodes.filter((n) => n.hiddenTable).map((n) => n.id)
  );

  const currentYear = years[currentYearIndex];

  function getNodeValue(node: VariablesTableProps["nodes"][0]): number {
    if (node.type === "VARIABLE") {
      const calculated = calculatedMap.get(node.id);
      if (calculated && calculated[selectedScenery]) {
        return (calculated[selectedScenery].years[String(currentYear)] as number) ?? 0;
      }
      return 0;
    }
    const scenery = node.sceneries[selectedScenery];
    if (!scenery) return 0;
    const yearsData = (scenery.years as Record<string, number>) ?? {};
    return yearsData[String(currentYear)] ?? 0;
  }

  function selectTr(nodeId: string) {
    setSelected((prev) =>
      prev.includes(nodeId)
        ? prev.filter((id) => id !== nodeId)
        : [...prev, nodeId]
    );
  }

  function hideSelected() {
    if (selected.length === 0) return;
    setSelectedHidden((prev) => [...prev, ...selected]);
    onHideSelected(selected);
    setSelected([]);
  }

  function showHidden() {
    if (selectedHidden.length === 0) return;
    onShowHidden(selectedHidden);
    setSelectedHidden([]);
  }

  const tableNodes = useMemo(() => {
    if (!query) return nodes;
    const q = query.toLowerCase();
    return nodes.filter((n) => n.name.toLowerCase().includes(q));
  }, [nodes, query]);

  return (
    <div className="shrink-0 mx-5 mb-5">
      {/* Toggle bar + inline controls */}
      <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-neutral-100/80 hover:bg-neutral-100 transition-colors mb-1.5">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-2.5"
        >
          {collapsed ? (
            <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 text-neutral-400" />
          )}
          <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wide">
            Variables
          </span>
          <span className="text-[11px] text-neutral-400">
            {nodes.length}
            {selected.length > 0 && ` \u00b7 ${selected.length} sel`}
          </span>
        </button>

        {!collapsed && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={hideSelected}
              disabled={selected.length === 0}
              className={cn(
                "text-[11px] font-medium px-2 py-1 rounded-lg transition-colors",
                selected.length > 0
                  ? "text-neutral-600 hover:bg-neutral-200/60"
                  : "text-neutral-300 cursor-not-allowed"
              )}
            >
              Hide
            </button>
            <button
              onClick={showHidden}
              disabled={selectedHidden.length === 0}
              className={cn(
                "text-[11px] font-medium px-2 py-1 rounded-lg transition-colors",
                selectedHidden.length > 0
                  ? "text-neutral-600 hover:bg-neutral-200/60"
                  : "text-neutral-300 cursor-not-allowed"
              )}
            >
              Show ({selectedHidden.length})
            </button>
            <button
              onClick={onExportCsv}
              className="text-[11px] font-medium px-2 py-1 rounded-lg text-neutral-600 hover:bg-neutral-200/60 transition-colors"
            >
              <Download className="h-3 w-3 inline mr-1" />
              CSV
            </button>
            <div className="w-px h-4 bg-neutral-300/50 mx-1" />
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-neutral-400" />
              <input
                type="text"
                placeholder="Search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-7 w-36 rounded-lg border border-neutral-200/60 bg-white pl-7 pr-2 text-[11px] text-neutral-700 placeholder:text-neutral-300 focus:outline-none focus:ring-1 focus:ring-neutral-300 transition-colors"
              />
            </div>
            <select
              value={selectedScenery}
              onChange={(e) => onSceneryChange(Number(e.target.value))}
              className="h-7 rounded-lg border border-neutral-200/60 bg-white px-2 text-[11px] text-neutral-600 focus:outline-none focus:ring-1 focus:ring-neutral-300"
            >
              {sceneryNames.map((name, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {!collapsed && (
        <div className="w-full rounded-xl border border-neutral-200/60 bg-white overflow-hidden h-[240px] flex flex-col">
          <div className="overflow-y-auto flex-1">
          <table className="w-full text-[12px]">
            <thead className="sticky top-0 z-[1]">
              <tr className="bg-neutral-50">
                <th className="text-left py-1.5 px-3 text-[10px] font-semibold text-neutral-400 uppercase tracking-wide w-[8%]">
                  Tier
                </th>
                <th className="text-left py-1.5 px-3 text-[10px] font-semibold text-neutral-400 uppercase tracking-wide w-[72%]">
                  Name
                </th>
                <th className="py-1.5 px-3 text-[10px] font-semibold text-neutral-400 uppercase tracking-wide">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      onClick={() => currentYearIndex > 0 && onYearChange(currentYearIndex - 1)}
                      className="text-neutral-400 hover:text-neutral-600 transition-colors"
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </button>
                    <span className="tabular-nums">{years[currentYearIndex]}</span>
                    <button
                      onClick={() => currentYearIndex < years.length - 1 && onYearChange(currentYearIndex + 1)}
                      className="text-neutral-400 hover:text-neutral-600 transition-colors"
                    >
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {tableNodes.map((node) => {
                const isNodeHidden = hiddenNodes.has(node.id);
                const isSelected = selected.includes(node.id);
                const isHiddenTable = selectedHidden.includes(node.id);
                const value = getNodeValue(node);

                return (
                  <tr
                    key={node.id}
                    onClick={() => selectTr(node.id)}
                    className={cn(
                      "border-t border-neutral-100/80 cursor-pointer transition-colors",
                      isSelected
                        ? "bg-teal-50/60"
                        : "hover:bg-neutral-50/60"
                    )}
                    style={(isNodeHidden || isHiddenTable) ? { display: "none" } : undefined}
                  >
                    <td className="py-1.5 px-3">
                      <span className="inline-flex items-center justify-center w-6 h-[18px] rounded text-[9px] font-bold bg-neutral-100 text-neutral-500">
                        L{node.tier}
                      </span>
                    </td>
                    <td className="py-1.5 px-3 text-[12px] text-neutral-700">
                      {node.name}
                    </td>
                    <td className="py-1.5 px-3 text-[12px] text-neutral-600 text-right tabular-nums font-medium">
                      {formatMonto(value)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}
