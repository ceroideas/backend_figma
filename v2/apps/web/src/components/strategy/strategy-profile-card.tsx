"use client";

import { cn } from "@/lib/utils";
import { Sparkles, Loader2, Layers, Play } from "lucide-react";
import { motion } from "framer-motion";
import { layoutSpring } from "@/lib/motion";

interface StrategyProfileCardProps {
  id: string;
  name: string;
  description?: string | null;
  color?: string | null;
  icon?: string | null;
  coverImage?: string | null;
  /** Fallback: project cover image for visual consistency */
  projectThumb?: string | null;
  overrideCount: number;
  simulationCount: number;
  isSelected: boolean;
  onClick: () => void;
  onGenerateCover?: (e: React.MouseEvent) => void;
  isGeneratingCover?: boolean;
  /** When provided, key elements get shared layoutId for morph animation */
  layoutIdPrefix?: string;
}

export function StrategyProfileCard({
  name,
  description,
  color,
  icon,
  coverImage,
  projectThumb,
  overrideCount,
  simulationCount,
  isSelected,
  onClick,
  onGenerateCover,
  isGeneratingCover,
  layoutIdPrefix,
}: StrategyProfileCardProps) {
  const accentColor = color || "#14b8a6";
  // Use strategy cover > project cover > gradient fallback
  const bgImage = coverImage || projectThumb;

  const prefix = layoutIdPrefix;

  // When layoutIdPrefix is set, the outer container is a motion.div with layoutId
  // Otherwise, fall back to a plain button
  if (prefix) {
    return (
      <motion.div
        layoutId={`strategy-card-${prefix}`}
        layout
        style={{ borderRadius: 16 }}
        transition={layoutSpring}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        }}
        role="button"
        tabIndex={0}
        className={cn(
          "group/card w-full text-left overflow-hidden cursor-pointer",
          isSelected
            ? "ring-2 ring-teal-500/50 shadow-lg shadow-teal-500/10"
            : "hover:shadow-lg ring-1 ring-neutral-200/60 hover:ring-neutral-300/80"
        )}
      >
        {/* Full-bleed cover with overlaid info */}
        <motion.div
          layoutId={`strategy-cover-${prefix}`}
          layout
          transition={layoutSpring}
          className="relative aspect-[16/9] overflow-hidden"
        >
          {bgImage ? (
            <motion.img
              layoutId={`strategy-img-${prefix}`}
              layout
              transition={layoutSpring}
              src={bgImage}
              alt=""
              className={cn(
                "w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105",
                !coverImage && projectThumb && "saturate-[0.8]"
              )}
            />
          ) : (
            <motion.div
              layoutId={`strategy-img-${prefix}`}
              layout
              transition={layoutSpring}
              className="w-full h-full transition-transform duration-700 group-hover/card:scale-105"
              style={{
                background: `linear-gradient(135deg, ${accentColor}, ${accentColor}88, ${accentColor}44)`,
              }}
            />
          )}

          {/* Strategy color tint overlay (when using project fallback) */}
          {!coverImage && projectThumb && (
            <div
              className="absolute inset-0 mix-blend-overlay opacity-40"
              style={{ backgroundColor: accentColor }}
            />
          )}

          {/* Bottom gradient */}
          <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />

          {/* Info overlaid at bottom */}
          <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-3 pt-6">
            <div className="flex items-center gap-2 mb-1">
              {icon && (
                <motion.span
                  layoutId={`strategy-icon-${prefix}`}
                  layout="position"
                  transition={layoutSpring}
                  className="text-base drop-shadow-md"
                >
                  {icon}
                </motion.span>
              )}
              <motion.div
                layoutId={`strategy-dot-${prefix}`}
                transition={layoutSpring}
                className="w-2 h-2 rounded-full shrink-0 ring-1 ring-white/30"
                style={{ backgroundColor: accentColor }}
              />
              <motion.h3
                layoutId={`strategy-name-${prefix}`}
                layout="position"
                transition={layoutSpring}
                className="font-semibold text-sm text-white truncate drop-shadow-sm"
              >
                {name}
              </motion.h3>
            </div>
            {description && (
              <motion.p
                layoutId={`strategy-desc-${prefix}`}
                layout="position"
                transition={layoutSpring}
                className="text-[11px] text-white/50 line-clamp-1 ml-0.5"
              >
                {description}
              </motion.p>
            )}
            <div className="flex items-center gap-3 mt-2 text-[10px] text-white/40 font-medium">
              <span className="inline-flex items-center gap-1">
                <Layers className="h-2.5 w-2.5" />
                {overrideCount} override{overrideCount !== 1 ? "s" : ""}
              </span>
              <span className="inline-flex items-center gap-1">
                <Play className="h-2.5 w-2.5" />
                {simulationCount} sim{simulationCount !== 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {/* AI cover button */}
          {onGenerateCover && (
            <span
              role="button"
              onClick={(e) => {
                e.stopPropagation();
                onGenerateCover(e);
              }}
              className={cn(
                "absolute top-2 right-2 flex items-center gap-1",
                "rounded-lg px-2 py-1 text-[10px] font-medium",
                "bg-white/90 text-neutral-600 backdrop-blur-sm",
                "border border-white/30",
                "opacity-0 group-hover/card:opacity-100 transition-opacity duration-200",
                "hover:bg-white hover:text-neutral-800",
                "shadow-sm cursor-pointer",
                isGeneratingCover && "opacity-100 cursor-wait"
              )}
            >
              {isGeneratingCover ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Sparkles className="h-3 w-3" />
              )}
              {isGeneratingCover ? "..." : coverImage ? "Regen" : "AI"}
            </span>
          )}

          {/* Selected glow dot */}
          {isSelected && (
            <div
              className="absolute top-2.5 left-2.5 w-2.5 h-2.5 rounded-full animate-pulse"
              style={{ backgroundColor: accentColor, boxShadow: `0 0 10px ${accentColor}` }}
            />
          )}
        </motion.div>
      </motion.div>
    );
  }

  // Fallback: no layoutId (plain button, original behavior)
  return (
    <button
      onClick={onClick}
      className={cn(
        "group/card w-full text-left rounded-2xl overflow-hidden transition-all duration-300",
        isSelected
          ? "ring-2 ring-teal-500/50 shadow-lg shadow-teal-500/10 scale-[1.02]"
          : "hover:shadow-lg ring-1 ring-neutral-200/60 hover:ring-neutral-300/80 hover:scale-[1.01]"
      )}
    >
      {/* Full-bleed cover with overlaid info */}
      <div className="relative aspect-[16/9] overflow-hidden">
        {bgImage ? (
          <img
            src={bgImage}
            alt=""
            className={cn(
              "w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105",
              !coverImage && projectThumb && "saturate-[0.8]"
            )}
          />
        ) : (
          <div
            className="w-full h-full transition-transform duration-700 group-hover/card:scale-105"
            style={{
              background: `linear-gradient(135deg, ${accentColor}, ${accentColor}88, ${accentColor}44)`,
            }}
          />
        )}

        {/* Strategy color tint overlay (when using project fallback) */}
        {!coverImage && projectThumb && (
          <div
            className="absolute inset-0 mix-blend-overlay opacity-40"
            style={{ backgroundColor: accentColor }}
          />
        )}

        {/* Bottom gradient */}
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />

        {/* Info overlaid at bottom */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-3 pt-6">
          <div className="flex items-center gap-2 mb-1">
            {icon && (
              <span className="text-base drop-shadow-md">{icon}</span>
            )}
            <div
              className="w-2 h-2 rounded-full shrink-0 ring-1 ring-white/30"
              style={{ backgroundColor: accentColor }}
            />
            <h3 className="font-semibold text-sm text-white truncate drop-shadow-sm">
              {name}
            </h3>
          </div>
          {description && (
            <p className="text-[11px] text-white/50 line-clamp-1 ml-0.5">
              {description}
            </p>
          )}
          <div className="flex items-center gap-3 mt-2 text-[10px] text-white/40 font-medium">
            <span className="inline-flex items-center gap-1">
              <Layers className="h-2.5 w-2.5" />
              {overrideCount} override{overrideCount !== 1 ? "s" : ""}
            </span>
            <span className="inline-flex items-center gap-1">
              <Play className="h-2.5 w-2.5" />
              {simulationCount} sim{simulationCount !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* AI cover button */}
        {onGenerateCover && (
          <span
            role="button"
            onClick={(e) => {
              e.stopPropagation();
              onGenerateCover(e);
            }}
            className={cn(
              "absolute top-2 right-2 flex items-center gap-1",
              "rounded-lg px-2 py-1 text-[10px] font-medium",
              "bg-white/90 text-neutral-600 backdrop-blur-sm",
              "border border-white/30",
              "opacity-0 group-hover/card:opacity-100 transition-opacity duration-200",
              "hover:bg-white hover:text-neutral-800",
              "shadow-sm cursor-pointer",
              isGeneratingCover && "opacity-100 cursor-wait"
            )}
          >
            {isGeneratingCover ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Sparkles className="h-3 w-3" />
            )}
            {isGeneratingCover ? "..." : coverImage ? "Regen" : "AI"}
          </span>
        )}

        {/* Selected glow dot */}
        {isSelected && (
          <div
            className="absolute top-2.5 left-2.5 w-2.5 h-2.5 rounded-full animate-pulse"
            style={{ backgroundColor: accentColor, boxShadow: `0 0 10px ${accentColor}` }}
          />
        )}
      </div>
    </button>
  );
}
