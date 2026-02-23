"use client";

import { useState, useMemo } from "react";
import {
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";

interface VariablesTableProps {
  nodes: Array<{
    id: number;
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
  hiddenNodes: Set<number>;
  calculatedMap: Map<number, { name: string; years: Record<string, number | null> }[]>;
  onYearChange: (index: number) => void;
  onSceneryChange: (index: number) => void;
  onHideSelected: (ids: number[]) => void;
  onShowHidden: (ids: number[]) => void;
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
  const [selected, setSelected] = useState<number[]>([]);
  const [selectedHidden, setSelectedHidden] = useState<number[]>(() =>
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

  function selectTr(nodeId: number) {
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
    <div className="mt-8 px-5 pb-8">
      <div className="flex items-center justify-between py-2">
        <div className="text-xs font-medium text-foreground">
          Variables summary ({selected.length} selected)
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); hideSelected(); }}
            className="ml-2 text-primary hover:underline"
          >
            Hide selected
          </a>
          {" | "}
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); showHidden(); }}
            className="text-primary hover:underline"
          >
            Show hidden ({selectedHidden.length})
          </a>
          {" | "}
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); onExportCsv(); }}
            className="text-primary hover:underline"
          >
            Export to CSV
          </a>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="text"
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-9 w-[300px] rounded-2xl"
          />
          <select
            value={selectedScenery}
            onChange={(e) => onSceneryChange(Number(e.target.value))}
            className="h-9 rounded-2xl border px-3 text-sm"
          >
            {sceneryNames.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="w-full bg-white rounded-2xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left py-2 px-3 text-xs font-medium text-gray-500 w-[10%]">
                LABEL
              </th>
              <th className="text-left py-2 px-3 text-xs font-medium text-gray-500 w-[70%]">
                NAME
              </th>
              <th className="py-2 px-3 text-xs font-medium text-gray-500">
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => currentYearIndex > 0 && onYearChange(currentYearIndex - 1)}
                    className="bg-transparent border-none text-[#000f55] hover:opacity-70"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span>{years[currentYearIndex]}</span>
                  <button
                    onClick={() => currentYearIndex < years.length - 1 && onYearChange(currentYearIndex + 1)}
                    className="bg-transparent border-none text-[#000f55] hover:opacity-70"
                  >
                    <ChevronRight className="h-4 w-4" />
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
                  className={`border-t cursor-pointer hover:bg-gray-50 ${
                    isSelected ? "bg-primary/10" : ""
                  } ${isHiddenTable ? "opacity-40" : ""}`}
                  style={isNodeHidden ? { display: "none" } : undefined}
                >
                  <td className={`py-2 px-3 font-bold ${!isNodeHidden ? "text-[#000f55]" : "text-muted-foreground"}`}>
                    L{node.tier}
                  </td>
                  <td className={`py-2 px-3 ${!isNodeHidden ? "text-[#000f55]" : "text-muted-foreground"}`}>
                    <span className="inline-flex items-center gap-3">
                      {isNodeHidden ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-foreground" />
                      )}
                      {node.name}
                    </span>
                  </td>
                  <td className={`py-2 px-3 text-right ${!isNodeHidden ? "text-[#000f55]" : "text-muted-foreground"}`}>
                    {formatMonto(value)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
