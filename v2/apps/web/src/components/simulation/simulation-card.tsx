"use client";

import { cn } from "@/lib/utils";
import { Activity, Clock, Layers, FlaskConical, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { staggerItem } from "@/lib/motion";

interface SimulationCardProps {
  id: string;
  name: string;
  color: string;
  chartImage?: string | null;
  steps: number;
  sceneryName?: string | null;
  year?: string | null;
  executionTime?: number | null;
  strategyProfile?: { name: string; color: string | null } | null;
  projectThumb?: string | null;
  isSelected: boolean;
  onClick: () => void;
  onDelete?: (e: React.MouseEvent) => void;
}

export function SimulationCard({
  name,
  color,
  chartImage,
  steps,
  sceneryName,
  year,
  executionTime,
  strategyProfile,
  isSelected,
  onClick,
  onDelete,
}: SimulationCardProps) {
  const accentColor = color || "#14b8a6";

  return (
    <motion.div
      variants={staggerItem}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "group/card relative w-full text-left rounded-2xl overflow-hidden cursor-pointer transition-all duration-300",
        isSelected
          ? "ring-2 ring-white/50 ring-offset-2 ring-offset-neutral-100 shadow-xl"
          : "hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/15"
      )}
      style={{ transition: "all 0.4s cubic-bezier(0.22, 1, 0.36, 1)" }}
    >
      {/* Gradient background */}
      <div
        className="relative aspect-[4/3] overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}cc 100%)`,
        }}
      >
        {/* Chart image overlay when available */}
        {chartImage && (
          <img
            src={chartImage}
            alt={name}
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-60 transition-transform duration-700 group-hover/card:scale-105"
          />
        )}

        {/* Dot grid pattern for cards without chart image */}
        {!chartImage && (
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          />
        )}

        {/* Bottom gradient overlay */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/25 to-transparent pointer-events-none" />

        {/* Info overlaid at bottom */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-4 pt-8">
          <div className="flex items-center gap-2 mb-1.5">
            <div
              className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white/20"
              style={{
                backgroundColor: "#fff",
                boxShadow: `0 0 8px ${accentColor}`,
              }}
            />
            <h3 className="font-semibold text-[15px] text-white truncate drop-shadow-sm">
              {name}
            </h3>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-white/60 font-medium flex-wrap">
            <span className="inline-flex items-center gap-1">
              <Activity className="h-3 w-3" />
              {steps.toLocaleString("de-DE")}
            </span>
            {sceneryName && (
              <span className="inline-flex items-center gap-1">
                <Layers className="h-3 w-3" />
                {sceneryName}
              </span>
            )}
            {year && (
              <span className="inline-flex items-center gap-1">{year}</span>
            )}
            {executionTime != null && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {executionTime.toFixed(1)}s
              </span>
            )}
          </div>

          {/* Strategy profile badge */}
          {strategyProfile && (
            <span
              className="inline-flex items-center gap-1 mt-2.5 px-2.5 py-1 rounded-full text-[10px] font-semibold text-white/90 backdrop-blur-sm"
              style={{
                backgroundColor: `${strategyProfile.color || accentColor}80`,
                border: "1px solid rgba(255,255,255,0.15)",
              }}
            >
              <FlaskConical className="h-2.5 w-2.5" />
              {strategyProfile.name}
            </span>
          )}
        </div>

        {/* Selected indicator */}
        {isSelected && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm border border-white/20">
            <div
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: "#fff", boxShadow: "0 0 8px rgba(255,255,255,0.6)" }}
            />
            <span className="text-[10px] font-semibold text-white/90">Active</span>
          </div>
        )}

        {/* Delete button on hover */}
        {onDelete && (
          <button
            onClick={onDelete}
            className={cn(
              "absolute top-3 right-3 z-20 flex items-center justify-center",
              "h-8 w-8 rounded-xl",
              "bg-black/30 text-white/60 backdrop-blur-sm",
              "border border-white/10",
              "opacity-0 group-hover/card:opacity-100 transition-all duration-200",
              "hover:bg-red-500/80 hover:text-white hover:border-red-400/30"
            )}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
