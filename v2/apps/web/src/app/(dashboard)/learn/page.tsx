"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, BookOpen, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { fadeUp, staggerContainer, staggerItem } from "@/lib/motion";
import {
  getAllModules,
  getLearningPath,
  getReferenceModules,
  resolveIcon,
} from "@/content/education";
import type { PageEducation } from "@/content/education/types";
import { EducationDrawer } from "@/components/education/education-drawer";

// ── Difficulty badge styles ──────────────────────────────────────────────────

const difficultyStyles: Record<string, string> = {
  beginner: "bg-emerald-50 text-emerald-600 border-emerald-200/60",
  intermediate: "bg-amber-50 text-amber-600 border-amber-200/60",
  advanced: "bg-rose-50 text-rose-600 border-rose-200/60",
};

// ── Gradient generator ───────────────────────────────────────────────────────

function moduleGradient(hue: number, isReference?: boolean): string {
  if (isReference) {
    return "linear-gradient(135deg, #404040 0%, #525252 100%)";
  }
  const h1 = 176 + hue;
  const h2 = 176 + hue + 8;
  return `linear-gradient(135deg, hsl(${h1}, 75%, 32%) 0%, hsl(${h2}, 65%, 42%) 100%)`;
}

function accentColor(hue: number, isReference?: boolean): string {
  if (isReference) return "#a3a3a3";
  return `hsl(${176 + hue}, 75%, 38%)`;
}

// ── BookmarkCard ─────────────────────────────────────────────────────────────

function BookmarkCard({
  module,
  index,
  isReference,
  onOpen,
}: {
  module: PageEducation;
  index: number;
  isReference?: boolean;
  onOpen: () => void;
}) {
  const meta = module.meta;
  if (!meta) return null;
  const Icon = resolveIcon(meta.iconName);

  return (
    <motion.button
      variants={staggerItem}
      onClick={onOpen}
      className={cn(
        "group relative text-left w-full rounded-2xl overflow-hidden",
        "border border-neutral-200/60 bg-white",
        "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:-translate-y-0.5",
        isReference
          ? "hover:shadow-lg hover:shadow-neutral-500/8"
          : "hover:shadow-lg hover:shadow-teal-500/10"
      )}
    >
      {/* Left accent ribbon */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px] group-hover:w-1 transition-all duration-300"
        style={{ background: accentColor(meta.hue, isReference) }}
      />

      {/* Gradient banner */}
      <div
        className="relative h-12 overflow-hidden transition-transform duration-700 ease-out group-hover:scale-[1.02] origin-bottom"
        style={{ background: moduleGradient(meta.hue, isReference) }}
      >
        {/* Step number */}
        {!isReference && (
          <span className="absolute left-5 top-1/2 -translate-y-1/2 text-white/25 text-lg font-bold tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
        {isReference && (
          <span className="absolute left-5 top-1/2 -translate-y-1/2 text-white/25 text-[10px] font-semibold uppercase tracking-wider">
            Ref
          </span>
        )}
        {/* Icon */}
        <Icon className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
      </div>

      {/* Content */}
      <div className="px-5 py-4">
        <h3 className="text-sm font-semibold text-neutral-900 leading-tight">
          {module.title}
        </h3>
        <p className="text-xs text-neutral-500 mt-1.5 line-clamp-2 leading-relaxed">
          {module.subtitle}
        </p>

        {/* Metadata row */}
        <div className="flex items-center gap-3 mt-3.5">
          <span className="inline-flex items-center gap-1 text-[10px] text-neutral-400 font-medium">
            <Layers className="h-3 w-3" />
            {module.sections.length}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-neutral-400 font-medium">
            <Clock className="h-3 w-3" />
            {meta.estimatedMinutes}m
          </span>
          <span
            className={cn(
              "text-[10px] font-medium px-1.5 py-0.5 rounded-md border",
              difficultyStyles[meta.difficulty] ?? difficultyStyles.beginner
            )}
          >
            {meta.difficulty}
          </span>
        </div>
      </div>
    </motion.button>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function LearnPage() {
  const [activeModule, setActiveModule] = useState<PageEducation | null>(null);
  const learningPath = getLearningPath();
  const references = getReferenceModules();
  const allModules = getAllModules();

  const totalMinutes = allModules.reduce(
    (sum, m) => sum + (m.meta?.estimatedMinutes ?? 0),
    0
  );

  return (
    <div className="p-8 lg:p-10 xl:p-12 max-w-6xl">
      {/* Hero */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 lg:text-4xl">
          Learning Path
        </h1>
        <p className="mt-2.5 text-base text-neutral-400 max-w-2xl leading-relaxed">
          Master financial modeling in Ztris — from your first node to advanced
          Monte Carlo simulations. Each module builds on the last.
        </p>

        {/* Stats */}
        <div className="flex items-center gap-5 mt-4">
          <span className="inline-flex items-center gap-1.5 text-sm text-neutral-500">
            <BookOpen className="h-4 w-4 text-teal-500" />
            {allModules.length} modules
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm text-neutral-500">
            <Clock className="h-4 w-4 text-teal-500" />
            ~{totalMinutes} min total
          </span>
        </div>
      </motion.div>

      {/* Divider */}
      <div className="w-full border-t border-neutral-100 my-8" />

      {/* Learning path grid */}
      <motion.div
        variants={staggerContainer(0.05)}
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {learningPath.map((module, i) => (
          <BookmarkCard
            key={module.pageSlug}
            module={module}
            index={i}
            onOpen={() => setActiveModule(module)}
          />
        ))}
      </motion.div>

      {/* Reference section */}
      {references.length > 0 && (
        <>
          <div className="mt-12 mb-4">
            <h2 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
              Reference
            </h2>
          </div>
          <motion.div
            variants={staggerContainer(0.05)}
            initial="hidden"
            animate="visible"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {references.map((module, i) => (
              <BookmarkCard
                key={module.pageSlug}
                module={module}
                index={i}
                isReference
                onOpen={() => setActiveModule(module)}
              />
            ))}
          </motion.div>
        </>
      )}

      {/* Education drawer */}
      {activeModule && (
        <EducationDrawer
          open={!!activeModule}
          onClose={() => setActiveModule(null)}
          content={activeModule}
        />
      )}
    </div>
  );
}
