"use client";

import { useMemo, useState } from "react";
import { ParentSize } from "@visx/responsive";
import { computeSensitivity, computeTailSensitivity, type SensitivityResult, type SensitivityOutput, type CsvDataRow, type NodeFormatMap, getFormatLabel } from "@ztris/shared";
import { ztris } from "@/lib/ztris-palette";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { AlertTriangle, Info } from "lucide-react";
import { ScatterPlot } from "./ScatterPlot";
import { SpiderChart } from "./SpiderChart";

type ViewMode = "tornado" | "spider" | "tail";
type SortKey = "spearman" | "regression" | "variance";

interface DriverStackTabProps {
  csvData: CsvDataRow[];
  samples: number[];
  nodeNames: string[];
  color: string;
  samplingMethod?: string;
  nodeFormatMap?: NodeFormatMap;
  nodeUnitMap?: Record<string, string | null>;
}

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

const fmtPct = (v: number) =>
  v.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";

export function DriverStackTab({ csvData, samples, nodeNames, color, samplingMethod, nodeFormatMap, nodeUnitMap }: DriverStackTabProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("tornado");
  const [sortKey, setSortKey] = useState<SortKey>("spearman");
  const [expandedNode, setExpandedNode] = useState<string | null>(null);

  const sensitivityOutput = useMemo(
    () => computeSensitivity(csvData, nodeNames),
    [csvData, nodeNames]
  );

  const tailSensitivityOutput = useMemo(
    () => computeTailSensitivity(csvData, samples, nodeNames, 0.05),
    [csvData, samples, nodeNames]
  );

  const activeSensitivity = viewMode === "tail" ? tailSensitivityOutput : sensitivityOutput;
  const { results: sensitivity, rSquared, conditionNumber } = activeSensitivity;

  const sorted = useMemo(() => {
    const items = [...sensitivity];
    switch (sortKey) {
      case "regression":
        items.sort((a, b) => Math.abs(b.regressionBeta) - Math.abs(a.regressionBeta));
        break;
      case "variance":
        items.sort((a, b) => b.varianceContrib - a.varianceContrib);
        break;
      default:
        items.sort((a, b) => Math.abs(b.spearmanRank) - Math.abs(a.spearmanRank));
    }
    return items;
  }, [sensitivity, sortKey]);

  // Auto-narrative
  const narrative = useMemo(() => {
    if (sorted.length === 0) return "";
    const topN = Math.min(3, sorted.length);
    const topVariance = sorted.slice(0, topN).reduce((s, r) => s + r.varianceContrib, 0);
    const top = sorted[0];
    return `Top ${topN} drivers explain ${fmtPct(topVariance)} of output variance. ${top.nodeName} has the strongest rank correlation (\u03C1 = ${fmt(top.spearmanRank)}).`;
  }, [sorted]);

  if (sensitivity.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-neutral-400">
        Not enough data for sensitivity analysis.
      </div>
    );
  }

  const getValue = (item: SensitivityResult): number => {
    switch (sortKey) {
      case "regression": return item.regressionBeta;
      case "variance": return item.varianceContrib;
      default: return item.spearmanRank;
    }
  };

  const maxAbsVal = Math.max(...sorted.map((item) => Math.abs(getValue(item))), 0.01);
  const isVariance = sortKey === "variance";

  const showRegressionWarnings = sortKey === "regression" || sortKey === "variance";
  const lowR2 = rSquared < 0.5;
  const highCondition = conditionNumber > 30;

  return (
    <div className="space-y-4">
      {/* View mode toggle */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">View</span>
        <div className="flex rounded-lg border border-neutral-200/60 overflow-hidden">
          {(["tornado", "spider", "tail"] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-3 py-1.5 text-[11px] font-medium transition-colors ${
                viewMode === mode
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-500 hover:bg-neutral-50"
              }`}
            >
              {mode === "tornado" ? "Tornado" : mode === "spider" ? "Spider" : "Tail 5%"}
            </button>
          ))}
        </div>
        {viewMode === "tail" && (
          <span className="text-[10px] text-neutral-400 italic">
            Sensitivity on worst 5% of outcomes only
          </span>
        )}
        {viewMode === "spider" && (
          <span className="text-[10px] text-neutral-400 italic">
            Output response as each input sweeps P10 to P90
          </span>
        )}
      </div>

      {/* Spider chart view */}
      {viewMode === "spider" && (
        <div className="h-[320px] w-full">
          <ParentSize>
            {({ width, height }) => (
              <SpiderChart
                samples={samples}
                csvData={csvData}
                nodeNames={sensitivity.map((r) => r.nodeName)}
                color={color}
                width={width}
                height={height}
              />
            )}
          </ParentSize>
        </div>
      )}

      {/* Tornado / Tail views share the same bar layout */}
      {viewMode !== "spider" && (
      <>
      {/* Header: segmented control + R² badge */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <p className="text-xs text-neutral-500 max-w-lg truncate">{narrative}</p>
          {showRegressionWarnings && (
            <span
              className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tabular-nums ${
                lowR2
                  ? "bg-amber-100 text-amber-700"
                  : "bg-neutral-100 text-neutral-600"
              }`}
            >
              R² = {rSquared.toFixed(2)}
            </span>
          )}
        </div>
        <div className="flex rounded-lg border border-neutral-200/60 overflow-hidden">
          {(["spearman", "regression", "variance"] as SortKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSortKey(key)}
              className={`px-3 py-1.5 text-[11px] font-medium transition-colors ${
                sortKey === key
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-500 hover:bg-neutral-50"
              }`}
            >
              {key === "spearman" ? "Rank Corr." : key === "regression" ? "Regression" : "Variance"}
            </button>
          ))}
        </div>
      </div>

      {/* Regression diagnostics warnings */}
      {showRegressionWarnings && (lowR2 || highCondition) && (
        <div className="space-y-1.5">
          {lowR2 && (
            <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200/60 px-3 py-2">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" />
              <p className="text-[11px] text-amber-700">
                Linear model explains &lt;50% of variance — regression metrics may be unreliable.
              </p>
            </div>
          )}
          {highCondition && (
            <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200/60 px-3 py-2">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" />
              <p className="text-[11px] text-amber-700">
                Correlated inputs detected (condition number: {conditionNumber > 1000 ? ">1000" : conditionNumber.toFixed(0)}) — regression coefficients may be unstable.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tornado bars */}
      <div className="space-y-1">
        {sorted.map((item) => {
          const val = getValue(item);
          const isPositive = val >= 0;
          const barWidth = isVariance
            ? (val / maxAbsVal) * 100
            : (Math.abs(val) / maxAbsVal) * 100;
          const barColor = isVariance
            ? color
            : isPositive ? ztris.positive : ztris.negative;

          const isExpanded = expandedNode === item.nodeName;

          return (
            <div key={item.nodeName}>
              <button
                className="w-full text-left group"
                onClick={() => setExpandedNode(isExpanded ? null : item.nodeName)}
              >
                <div className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-neutral-50 transition-colors">
                  {/* Label + unit badge */}
                  <span className="text-xs font-medium text-neutral-700 w-32 shrink-0 flex items-center gap-1.5 min-w-0">
                    <span className="truncate">{item.nodeName}</span>
                    {(() => {
                      const label = getFormatLabel(nodeFormatMap?.[item.nodeName], nodeUnitMap?.[item.nodeName]);
                      return label ? (
                        <span className="shrink-0 px-1 py-px rounded text-[9px] font-semibold bg-neutral-100 text-neutral-400">
                          {label}
                        </span>
                      ) : null;
                    })()}
                  </span>

                  {/* Bar */}
                  <div className="flex-1 h-5 relative">
                    {isVariance ? (
                      /* Variance: left-aligned bar */
                      <div className="absolute inset-y-0 left-0 flex items-center w-full">
                        <div
                          className="h-4 rounded-r transition-all duration-300"
                          style={{
                            width: `${Math.max(barWidth, 1)}%`,
                            backgroundColor: barColor,
                            opacity: 0.75,
                          }}
                        />
                      </div>
                    ) : (
                      /* Correlation: centered bar */
                      <div className="absolute inset-y-0 left-0 w-full flex items-center">
                        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-neutral-200" />
                        <div
                          className="absolute h-4 rounded transition-all duration-300"
                          style={{
                            width: `${Math.max(barWidth / 2, 0.5)}%`,
                            backgroundColor: barColor,
                            opacity: 0.75,
                            ...(isPositive
                              ? { left: "50%" }
                              : { right: "50%" }),
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Value */}
                  <span className="text-[11px] font-mono text-neutral-500 w-16 text-right shrink-0 tabular-nums">
                    {isVariance ? fmtPct(val) : fmt(val)}
                  </span>
                </div>
              </button>

              {/* Expanded detail panel */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    variants={fadeUp}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="ml-4 mr-2 mb-2 p-3 rounded-xl border border-neutral-200/60 bg-neutral-50/50"
                  >
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <div>
                        <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">Spearman</div>
                        <div className="text-sm font-semibold tabular-nums">{fmt(item.spearmanRank)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">SRC</div>
                        <div className="text-sm font-semibold tabular-nums">{fmt(item.regressionBeta)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">PRCC</div>
                        <div className="text-sm font-semibold tabular-nums">{fmt(item.prcc)}</div>
                      </div>
                    </div>
                    {samplingMethod === "mc" && (
                      <div className="flex items-start gap-1.5 mb-3">
                        <Info className="h-3 w-3 text-neutral-400 mt-0.5 shrink-0" />
                        <p className="text-[10px] text-neutral-400">
                          PRCC estimates are noisier with Monte Carlo sampling. Use LHS for more stable results.
                        </p>
                      </div>
                    )}
                    <div className="h-[180px]">
                      <ParentSize>
                        {({ width, height }) => (
                          <ScatterPlot
                            xs={csvData.map((row) => Number(row[item.nodeName]) || 0)}
                            ys={csvData.map((row) => Number(row["_result"]) || 0)}
                            xLabel={item.nodeName}
                            yLabel="Output"
                            width={width}
                            height={height}
                            color={color}
                            showRegression
                          />
                        )}
                      </ParentSize>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      </>
      )}
    </div>
  );
}
