"use client";

import { useState, useMemo } from "react";
import { ParentSize } from "@visx/responsive";
import { XlChart } from "@/visx/core/prebuilt";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, staggerItem } from "@/lib/motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  ChevronDown,
  ArrowUpDown,
  TrendingUp,
} from "lucide-react";

interface NodeValuesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  csvData: Record<string, number>[];
  samples: number[];
  selectedColor: string;
}

const fmt = (v: number) =>
  v.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function computeStats(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const mean = sorted.reduce((a, b) => a + b, 0) / n;
  const median =
    n % 2 === 0
      ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
      : sorted[Math.floor(n / 2)];
  const variance = sorted.reduce((sum, v) => sum + (v - mean) ** 2, 0) / n;
  const stdDev = Math.sqrt(variance);
  const min = sorted[0];
  const max = sorted[n - 1];
  const p5 = sorted[Math.floor(n * 0.05)];
  const p95 = sorted[Math.floor(n * 0.95)];
  return { mean, median, stdDev, min, max, p5, p95, n };
}

function computeHistogram(values: number[]) {
  if (!values.length) return [];
  const sorted = [...values].sort((a, b) => a - b);
  const binCount = Math.max(1, Math.min(25, Math.ceil(Math.sqrt(sorted.length))));
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const binWidth = (max - min) / binCount || 1;
  const bins = Array.from({ length: binCount }, (_, i) => ({
    label: ((min + binWidth * i + min + binWidth * (i + 1)) / 2).toLocaleString(
      "de-DE",
      { maximumFractionDigits: 0 }
    ),
    count: 0,
  }));
  sorted.forEach((v) => {
    const idx = Math.max(0, Math.min(Math.floor((v - min) / binWidth), binCount - 1));
    bins[idx].count++;
  });
  return bins;
}

type SortField = "iteration" | "nodeValue" | "result";
type SortDir = "asc" | "desc";

export function NodeValuesModal({
  open,
  onOpenChange,
  csvData,
  samples,
  selectedColor,
}: NodeValuesModalProps) {
  const nodeNames = useMemo(() => {
    if (!csvData?.length) return [];
    return Object.keys(csvData[0]).filter(
      (k) => k !== "_iteration" && k !== "_result"
    );
  }, [csvData]);

  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sortField, setSortField] = useState<SortField>("iteration");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  // Auto-select first node
  const activeNode = selectedNode ?? nodeNames[0] ?? null;

  const nodeValues = useMemo(() => {
    if (!activeNode || !csvData?.length) return [];
    return csvData.map((row) => row[activeNode] ?? 0);
  }, [activeNode, csvData]);

  const stats = useMemo(() => computeStats(nodeValues), [nodeValues]);
  const histogram = useMemo(() => computeHistogram(nodeValues), [nodeValues]);

  const tableRows = useMemo(() => {
    if (!activeNode || !csvData?.length) return [];
    const rows = csvData.map((row, i) => ({
      iteration: i + 1,
      nodeValue: row[activeNode] ?? 0,
      result: samples[i] ?? row._result ?? 0,
    }));

    rows.sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      return (a[sortField] - b[sortField]) * mul;
    });

    return rows;
  }, [activeNode, csvData, samples, sortField, sortDir]);

  const MAX_VISIBLE = 500;
  const visibleRows = tableRows.slice(0, MAX_VISIBLE);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const statItems = stats
    ? [
        { label: "Mean", value: fmt(stats.mean) },
        { label: "Median (P50)", value: fmt(stats.median) },
        { label: "Std Dev", value: fmt(stats.stdDev) },
        { label: "Min", value: fmt(stats.min) },
        { label: "Max", value: fmt(stats.max) },
        { label: "P5", value: fmt(stats.p5) },
        { label: "P95", value: fmt(stats.p95) },
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-3xl max-h-[85vh] overflow-y-auto"
        onClose={() => onOpenChange(false)}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-neutral-400" />
            Node Values Explorer
          </DialogTitle>
        </DialogHeader>

        <div className="mt-5 space-y-6">
          {/* Node selector */}
          <div className="relative">
            <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2 block">
              Select Node
            </label>
            <button
              className="w-full flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-medium text-neutral-900 hover:bg-neutral-50 transition-colors"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              {activeNode || "Select a node…"}
              <ChevronDown
                className={`h-4 w-4 text-neutral-400 transition-transform ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {dropdownOpen && (
              <div className="absolute z-20 mt-1 w-full rounded-xl border border-neutral-200 bg-white shadow-lg max-h-48 overflow-auto">
                {nodeNames.map((name) => (
                  <button
                    key={name}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-neutral-50 transition-colors ${
                      activeNode === name
                        ? "bg-neutral-100 font-medium"
                        : ""
                    }`}
                    onClick={() => {
                      setSelectedNode(name);
                      setDropdownOpen(false);
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {activeNode && stats && (
              <motion.div
                key={activeNode}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="space-y-6"
              >
                {/* Per-node statistics */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart3 className="h-4 w-4 text-neutral-400" />
                    <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                      Statistics
                    </span>
                    <span className="text-xs text-neutral-400 ml-auto tabular-nums">
                      {stats.n.toLocaleString("de-DE")} iterations
                    </span>
                  </div>
                  <motion.div
                    className="grid grid-cols-2 sm:grid-cols-4 gap-3"
                    variants={staggerContainer(0.03)}
                    initial="hidden"
                    animate="visible"
                  >
                    {statItems.map((item) => (
                      <motion.div
                        key={item.label}
                        variants={staggerItem}
                        className="rounded-xl border border-neutral-200/60 bg-neutral-50/50 p-3"
                      >
                        <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider mb-1">
                          {item.label}
                        </div>
                        <div className="text-sm font-semibold tabular-nums text-neutral-900">
                          €{item.value}
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>

                {/* Per-node histogram */}
                {histogram.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <BarChart3 className="h-4 w-4 text-neutral-400" />
                      <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                        Distribution
                      </span>
                    </div>
                    <div className="h-[220px] rounded-xl border border-neutral-200/60 bg-white p-3">
                      <ParentSize>
                        {({ width, height }) => (
                          <XlChart
                            type="xlColumnClustered"
                            data={histogram}
                            width={width}
                            height={height}
                            palette={[selectedColor]}
                            showLegend={false}
                            showGrid={true}
                            columnMapping={{
                              label: "label",
                              values: "count",
                            }}
                            animate={true}
                          />
                        )}
                      </ParentSize>
                    </div>
                  </div>
                )}

                {/* Values table */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <ArrowUpDown className="h-4 w-4 text-neutral-400" />
                      <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                        Values
                      </span>
                    </div>
                    {tableRows.length > MAX_VISIBLE && (
                      <span className="text-xs text-neutral-400 tabular-nums">
                        Showing {MAX_VISIBLE.toLocaleString("de-DE")} of{" "}
                        {tableRows.length.toLocaleString("de-DE")}
                      </span>
                    )}
                  </div>
                  <div className="rounded-xl border border-neutral-200/60 overflow-hidden">
                    <div className="max-h-[280px] overflow-auto">
                      <table className="w-full text-sm">
                        <thead className="sticky top-0 bg-neutral-50 border-b border-neutral-200/60">
                          <tr>
                            {[
                              {
                                field: "iteration" as SortField,
                                label: "Iteration",
                              },
                              {
                                field: "nodeValue" as SortField,
                                label: "Node Value",
                              },
                              {
                                field: "result" as SortField,
                                label: "Tier-0 Result",
                              },
                            ].map(({ field, label }) => (
                              <th
                                key={field}
                                className="py-2.5 px-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider cursor-pointer hover:text-neutral-700 transition-colors select-none"
                                onClick={() => toggleSort(field)}
                              >
                                <span className="flex items-center gap-1">
                                  {label}
                                  {sortField === field && (
                                    <span className="text-neutral-900">
                                      {sortDir === "asc" ? "↑" : "↓"}
                                    </span>
                                  )}
                                </span>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {visibleRows.map((row, i) => (
                            <tr
                              key={i}
                              className="border-b border-neutral-100 last:border-0 hover:bg-neutral-50/50 transition-colors"
                            >
                              <td className="py-2 px-3 tabular-nums font-mono text-xs text-neutral-500">
                                {row.iteration}
                              </td>
                              <td className="py-2 px-3 tabular-nums font-mono text-xs text-neutral-900">
                                €{fmt(row.nodeValue)}
                              </td>
                              <td className="py-2 px-3 tabular-nums font-mono text-xs text-neutral-600">
                                €{fmt(row.result)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
