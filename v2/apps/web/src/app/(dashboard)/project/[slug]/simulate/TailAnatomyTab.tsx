"use client";

import { useMemo, useState } from "react";
import { analyzeTail, computeRiskMetrics, getWorstIterations, formatNodeValueCompact, getFormatLabel, type CsvDataRow, type NodeFormatMap } from "@ztris/shared";
import { ztris } from "@/lib/ztris-palette";
import { ChevronDown } from "lucide-react";

interface TailAnatomyTabProps {
  csvData: CsvDataRow[];
  samples: number[];
  nodeNames: string[];
  color: string;
  nodeFormatMap?: NodeFormatMap;
  nodeUnitMap?: Record<string, string | null>;
}

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtShort = (v: number) => {
  if (Math.abs(v) >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
  if (Math.abs(v) >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return v.toFixed(2);
};

export function TailAnatomyTab({ csvData, samples, nodeNames, color, nodeFormatMap, nodeUnitMap }: TailAnatomyTabProps) {
  const [threshold, setThreshold] = useState(5);
  const [showWorstIterations, setShowWorstIterations] = useState(false);

  /** Format a node value using its display format, falling back to fmtShort */
  const fmtNode = (name: string, value: number) =>
    formatNodeValueCompact(value, nodeFormatMap?.[name], nodeUnitMap?.[name]);

  const tailAnalysis = useMemo(
    () => analyzeTail(csvData, samples, threshold, nodeNames),
    [csvData, samples, threshold, nodeNames]
  );

  const riskMetrics = useMemo(
    () => computeRiskMetrics(samples),
    [samples]
  );

  const worstIterations = useMemo(
    () => getWorstIterations(csvData as Record<string, number>[], samples, 5),
    [csvData, samples]
  );

  // Auto-narrative
  const narrative = useMemo(() => {
    const drivers = tailAnalysis.nodeShifts.filter((s) => s.isDriverOfTail);
    if (drivers.length === 0) return `In the worst ${threshold}%, no single input shifts more than 1 standard deviation.`;

    const parts = drivers.slice(0, 2).map((d) => {
      const dir = d.shiftStdDevs < 0 ? "drops" : "spikes";
      return `${d.nodeName} ${dir} to ${fmtNode(d.nodeName, d.tailMean)} (vs ${fmtNode(d.nodeName, d.medianMean)} median)`;
    });
    return `In the worst ${threshold}%, ${parts.join(" and ")}. These factors explain the downside scenario.`;
  }, [tailAnalysis, threshold]);

  if (samples.length < 10) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-neutral-400">
        Not enough samples for tail analysis.
      </div>
    );
  }

  const maxShift = Math.max(...tailAnalysis.nodeShifts.map((s) => Math.abs(s.shiftStdDevs)), 0.1);

  return (
    <div className="space-y-4">
      {/* Header + threshold selector */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h4 className="text-xs font-semibold text-neutral-700">
            What causes the worst {threshold}% of outcomes?
          </h4>
          <p className="text-xs text-neutral-500 mt-1 max-w-lg">{narrative}</p>
        </div>
        <div className="flex rounded-lg border border-neutral-200/60 overflow-hidden">
          {[1, 5, 10].map((pct) => (
            <button
              key={pct}
              onClick={() => setThreshold(pct)}
              className={`px-3 py-1.5 text-[11px] font-medium transition-colors ${
                threshold === pct
                  ? "bg-neutral-900 text-white"
                  : "bg-white text-neutral-500 hover:bg-neutral-50"
              }`}
            >
              {pct}%
            </button>
          ))}
        </div>
      </div>

      {/* Risk summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "VaR (5%)", value: riskMetrics.var5, desc: "Worst case at 95% confidence" },
          { label: "CVaR (5%)", value: riskMetrics.cvar5, desc: "Avg. of worst 5%" },
          { label: "VaR (1%)", value: riskMetrics.var1, desc: "Worst case at 99% confidence" },
          { label: "CVaR (1%)", value: riskMetrics.cvar1, desc: "Avg. of worst 1%" },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-neutral-200/60 bg-white p-3"
          >
            <div className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">
              {card.label}
            </div>
            <div className="text-lg font-bold tabular-nums text-neutral-900 mt-0.5">
              €{fmt(card.value)}
            </div>
            <div className="text-[10px] text-neutral-400 mt-0.5">{card.desc}</div>
          </div>
        ))}
      </div>

      {/* Node shift list */}
      <div className="space-y-1">
        <div className="flex items-center gap-3 px-2 py-1 text-[10px] font-medium text-neutral-400 uppercase tracking-wider">
          <span className="w-32">Node</span>
          <span className="w-20 text-right">Median</span>
          <span className="w-6 text-center" />
          <span className="w-20 text-right">Tail</span>
          <span className="flex-1" />
          <span className="w-14 text-right">Shift (\u03C3)</span>
        </div>
        {tailAnalysis.nodeShifts.map((shift) => {
          const barWidth = (Math.abs(shift.shiftStdDevs) / maxShift) * 100;
          const isNegShift = shift.shiftStdDevs < 0;
          const barColor = shift.isDriverOfTail ? ztris.negative : "#d4d4d4";

          return (
            <div
              key={shift.nodeName}
              className={`flex items-center gap-3 px-2 py-2 rounded-lg ${
                shift.isDriverOfTail ? "bg-red-50/50" : "hover:bg-neutral-50"
              } transition-colors`}
            >
              <span className="text-xs font-medium text-neutral-700 w-32 flex items-center gap-1.5 min-w-0 shrink-0">
                <span className="truncate">{shift.nodeName}</span>
                {(() => {
                  const label = getFormatLabel(nodeFormatMap?.[shift.nodeName], nodeUnitMap?.[shift.nodeName]);
                  return label ? (
                    <span className="shrink-0 px-1 py-px rounded text-[9px] font-semibold bg-neutral-100 text-neutral-400">
                      {label}
                    </span>
                  ) : null;
                })()}
              </span>
              <span className="text-[11px] font-mono text-neutral-500 w-20 text-right tabular-nums">
                {fmtNode(shift.nodeName, shift.medianMean)}
              </span>
              <span className="text-neutral-300 w-6 text-center text-[10px]">→</span>
              <span className={`text-[11px] font-mono w-20 text-right tabular-nums ${
                shift.isDriverOfTail ? "text-red-600 font-semibold" : "text-neutral-500"
              }`}>
                {fmtNode(shift.nodeName, shift.tailMean)}
              </span>
              <div className="flex-1 h-4 relative">
                <div
                  className="absolute inset-y-0 rounded transition-all duration-300"
                  style={{
                    width: `${Math.max(barWidth, 2)}%`,
                    backgroundColor: barColor,
                    left: isNegShift ? undefined : 0,
                    right: isNegShift ? 0 : undefined,
                    opacity: 0.6,
                  }}
                />
              </div>
              <span className={`text-[11px] font-mono w-14 text-right tabular-nums ${
                shift.isDriverOfTail ? "text-red-600 font-bold" : "text-neutral-500"
              }`}>
                {shift.shiftStdDevs >= 0 ? "+" : ""}{shift.shiftStdDevs.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Tail count info */}
      <div className="text-[10px] text-neutral-400 px-2">
        Analyzing {tailAnalysis.tailCount.toLocaleString()} samples below €{fmt(tailAnalysis.tailCutoff)} (worst {threshold}%)
      </div>

      {/* Worst iterations drill-down */}
      {worstIterations.length > 0 && (
        <div className="border border-neutral-200/60 rounded-xl overflow-hidden">
          <button
            onClick={() => setShowWorstIterations((prev) => !prev)}
            className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            <span>Worst iterations</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-200 ${
                showWorstIterations ? "rotate-180" : ""
              }`}
            />
          </button>
          {showWorstIterations && (
            <div className="border-t border-neutral-200/60 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-neutral-50/80">
                    <th className="px-2 py-1.5 text-left text-[10px] font-medium text-neutral-400 uppercase tracking-wider">
                      #
                    </th>
                    <th className="px-2 py-1.5 text-right text-[10px] font-medium text-neutral-400 uppercase tracking-wider">
                      Result
                    </th>
                    {nodeNames.map((name) => (
                      <th
                        key={name}
                        className="px-2 py-1.5 text-right text-[10px] font-medium text-neutral-400 uppercase tracking-wider max-w-[80px] truncate"
                        title={name}
                      >
                        {name.length > 10 ? name.slice(0, 9) + "\u2026" : name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {worstIterations.map((row, idx) => (
                    <tr
                      key={idx}
                      className={`${idx % 2 === 0 ? "bg-white" : "bg-neutral-50/40"} hover:bg-red-50/30 transition-colors`}
                    >
                      <td className="px-2 py-1.5 font-mono text-neutral-400 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono font-semibold text-red-600 tabular-nums">
                        €{fmtShort(row._result)}
                      </td>
                      {nodeNames.map((name) => (
                        <td
                          key={name}
                          className="px-2 py-1.5 text-right font-mono text-neutral-600 tabular-nums"
                        >
                          {fmtNode(name, Number(row[name]) || 0)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
