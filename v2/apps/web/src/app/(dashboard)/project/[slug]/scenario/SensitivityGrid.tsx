"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { staggerContainer, tableRowStagger } from "@/lib/motion";

interface GridData {
  node0: { name: string; variations: number[] };
  node1: { name: string; variations: number[] };
  pctLabels: string[];
  results: number[][];
}

interface SensitivityGridProps {
  grid: GridData | null;
  showPreview: boolean;
  selectedNodeCount: number;
  tier0Name: string | null;
}

export function SensitivityGrid({
  grid,
  showPreview,
  selectedNodeCount,
  tier0Name,
}: SensitivityGridProps) {
  if (!grid || !(showPreview || selectedNodeCount === 2)) {
    return (
      <div className="h-[300px] flex items-center justify-center text-neutral-500">
        Select exactly 2 variables to see the sensitivity grid
      </div>
    );
  }

  const centerVal = grid.results[2]?.[2] ?? 0;

  // Heat-map tinting: intensity proportional to deviation from center
  function getHeatBg(val: number, isCenter: boolean): string | undefined {
    if (isCenter) return undefined;
    const diff = val - centerVal;
    if (diff === 0) return undefined;
    const maxDiff = Math.max(
      ...grid!.results.flat().map((v) => Math.abs(v - centerVal))
    ) || 1;
    const intensity = Math.min(Math.abs(diff) / maxDiff, 1) * 0.12;
    return diff > 0
      ? `rgba(58, 154, 110, ${intensity})`
      : `rgba(193, 90, 80, ${intensity})`;
  }

  return (
    <>
      {tier0Name && (
        <p className="text-sm text-neutral-500 mt-1 mb-3">
          {tier0Name}: €{centerVal.toLocaleString("de-DE", { minimumFractionDigits: 2 })}
        </p>
      )}
      <div className="overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="py-3 px-4 text-left text-sm text-neutral-500">
                {grid.node1.name} ↓ / {grid.node0.name} →
              </th>
              {grid.node0.variations.map((v, i) => (
                <th key={i} className="py-3 px-4 text-right text-sm">
                  <div className="font-mono tabular-nums">
                    {v.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                  </div>
                  <div className="text-neutral-500">{grid.pctLabels[i]}</div>
                </th>
              ))}
            </tr>
          </thead>
          <motion.tbody variants={staggerContainer()} initial="hidden" animate="visible" className="divide-y divide-border">
            {grid.results.map((row, i) => (
              <motion.tr key={i} variants={tableRowStagger}>
                <td className="py-3 px-4 text-sm font-medium">
                  <div className="font-mono tabular-nums">
                    {grid.node1.variations[i].toLocaleString("en-US", {
                      maximumFractionDigits: 0,
                    })}
                  </div>
                  <div className="text-neutral-500">{grid.pctLabels[i]}</div>
                </td>
                {row.map((val, j) => {
                  const isCenter = i === 2 && j === 2;
                  const diff = val - centerVal;

                  return (
                    <td
                      key={j}
                      className={cn(
                        "py-3 px-4 text-right font-mono tabular-nums text-sm",
                        isCenter && "font-bold bg-neutral-900 text-white rounded",
                        !isCenter && diff > 0 && "text-green-600",
                        !isCenter && diff < 0 && "text-red-600"
                      )}
                      style={
                        !isCenter ? { backgroundColor: getHeatBg(val, isCenter) } : undefined
                      }
                    >
                      {val.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  );
                })}
              </motion.tr>
            ))}
          </motion.tbody>
        </table>
      </div>
    </>
  );
}
