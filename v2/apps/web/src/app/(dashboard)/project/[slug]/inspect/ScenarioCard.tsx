"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { spring } from "@/lib/motion";
import type { Tier0YearValue } from "@/hooks/use-impact-analysis";

export interface SelectedPoint {
  sceneryIdx: number;
  year: number;
}

interface Props {
  sceneryName: string;
  sceneryIndex: number;
  data: Tier0YearValue[];
  pointA: SelectedPoint | null;
  pointB: SelectedPoint | null;
  onSelectPoint: (sceneryIdx: number, year: number) => void;
}

const fmt = (v: number) =>
  v.toLocaleString("de-DE", { maximumFractionDigits: 0 });

export function ScenarioCard({
  sceneryName,
  sceneryIndex,
  data,
  pointA,
  pointB,
  onSelectPoint,
}: Props) {
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  const { maxVal, minVal } = useMemo(() => {
    const vals = data.map((d) => d.value);
    return {
      maxVal: Math.max(...vals),
      minVal: Math.min(0, Math.min(...vals)),
    };
  }, [data]);

  const range = maxVal - minVal || 1;
  const chartHeight = 180;
  const barMaxH = chartHeight - 28;

  const getBarHeight = (val: number) => {
    const normalized = ((val - minVal) / range) * barMaxH;
    return Math.max(normalized, 6);
  };

  const getPointLabel = (year: number): "A" | "B" | null => {
    if (pointA?.sceneryIdx === sceneryIndex && pointA?.year === year) return "A";
    if (pointB?.sceneryIdx === sceneryIndex && pointB?.year === year) return "B";
    return null;
  };

  return (
    <div
      className="relative rounded-2xl overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/15"
      style={{ background: "linear-gradient(135deg, #5eead4 0%, #5eead4cc 100%)" }}
    >
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent pointer-events-none" />

      <div className="relative">
        <h3 className="text-sm font-semibold text-white mb-4 truncate">
          {sceneryName}
        </h3>

        <div
          className="flex items-end gap-1 overflow-hidden"
          style={{ height: `${chartHeight}px` }}
        >
          {data.map((d, i) => {
            const label = getPointLabel(d.year);
            const isSelected = label !== null;
            const isHovered = hoveredYear === d.year;
            const barH = getBarHeight(d.value);

            return (
              <div
                key={d.year}
                className="flex-1 min-w-0 flex flex-col items-center justify-end cursor-pointer group relative"
                onClick={() => onSelectPoint(sceneryIndex, d.year)}
                onMouseEnter={() => setHoveredYear(d.year)}
                onMouseLeave={() => setHoveredYear(null)}
              >
                {/* Point badge */}
                {label && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={cn(
                      "absolute -top-1 z-10 text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center",
                      label === "A"
                        ? "bg-white/90 text-teal-800"
                        : "bg-white/60 text-teal-900"
                    )}
                  >
                    {label}
                  </motion.span>
                )}

                {/* Value label */}
                <div
                  className={cn(
                    "text-[10px] font-semibold tabular-nums mb-1 transition-all duration-200 font-mono whitespace-nowrap",
                    isSelected || isHovered ? "opacity-100" : "opacity-0",
                    isSelected ? "text-white" : "text-white/60"
                  )}
                >
                  {fmt(d.value)}
                </div>

                {/* Bar */}
                <motion.div
                  className={cn(
                    "w-full max-w-[56px] rounded-md transition-all duration-200",
                    isSelected
                      ? label === "A"
                        ? "bg-white/80"
                        : "bg-white/50"
                      : "bg-white/20 group-hover:bg-white/30"
                  )}
                  initial={{ height: 0 }}
                  animate={{ height: `${barH}px` }}
                  transition={{ ...spring.default, delay: i * 0.03 }}
                />
              </div>
            );
          })}
        </div>

        {/* Year labels */}
        <div className="flex gap-1 mt-2.5 pt-2.5 border-t border-white/15 overflow-hidden">
          {data.map((d) => {
            const label = getPointLabel(d.year);
            return (
              <div
                key={d.year}
                className={cn(
                  "flex-1 min-w-0 flex flex-col items-center cursor-pointer transition-colors",
                  label
                    ? "text-white"
                    : "text-white/50 hover:text-white/70"
                )}
                onClick={() => onSelectPoint(sceneryIndex, d.year)}
              >
                <span
                  className={cn(
                    "text-[10px]",
                    label ? "font-bold" : "font-medium"
                  )}
                >
                  {d.year}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
