import type { PageEducation, ModuleMeta } from "./types";
import type { LucideIcon } from "lucide-react";
import {
  Rocket,
  Hammer,
  SlidersHorizontal,
  Activity,
  Play,
  Search,
  BarChart3,
  BookText,
} from "lucide-react";
import { buildEducation } from "./build";
import { simulateEducation } from "./simulate";
import { inspectEducation } from "./inspect";
import { scenarioEducation } from "./scenario";
import { waterfallEducation } from "./waterfall";
import { distributionsEducation } from "./distributions";
import { glossaryEducation } from "./glossary";
import { projectsEducation } from "./projects";

// ── Icon resolver ────────────────────────────────────────────────────────────

const iconMap: Record<string, LucideIcon> = {
  Rocket,
  Hammer,
  SlidersHorizontal,
  Activity,
  Play,
  Search,
  BarChart3,
  BookText,
};

export function resolveIcon(iconName: string): LucideIcon {
  return iconMap[iconName] ?? BookText;
}

// ── Module metadata ──────────────────────────────────────────────────────────

const moduleMeta: Record<string, ModuleMeta> = {
  projects:      { order: 0, iconName: "Rocket",             estimatedMinutes: 5, difficulty: "beginner",      hue: 0  },
  build:         { order: 1, iconName: "Hammer",              estimatedMinutes: 4, difficulty: "beginner",      hue: 5  },
  scenario:      { order: 2, iconName: "SlidersHorizontal",   estimatedMinutes: 4, difficulty: "intermediate",  hue: 10 },
  distributions: { order: 3, iconName: "Activity",            estimatedMinutes: 7, difficulty: "intermediate",  hue: 15 },
  simulate:      { order: 4, iconName: "Play",                estimatedMinutes: 5, difficulty: "intermediate",  hue: 20 },
  inspect:       { order: 5, iconName: "Search",              estimatedMinutes: 4, difficulty: "intermediate",  hue: 25 },
  waterfall:     { order: 6, iconName: "BarChart3",           estimatedMinutes: 4, difficulty: "beginner",      hue: 30 },
  glossary:      { order: 7, iconName: "BookText",            estimatedMinutes: 5, difficulty: "beginner",      hue: 0, isReference: true },
};

// ── Content map with metadata ────────────────────────────────────────────────

const contentMap: Record<string, PageEducation> = {
  build:         { ...buildEducation,         meta: moduleMeta.build },
  simulate:      { ...simulateEducation,      meta: moduleMeta.simulate },
  inspect:       { ...inspectEducation,       meta: moduleMeta.inspect },
  scenario:      { ...scenarioEducation,      meta: moduleMeta.scenario },
  waterfall:     { ...waterfallEducation,     meta: moduleMeta.waterfall },
  distributions: { ...distributionsEducation, meta: moduleMeta.distributions },
  glossary:      { ...glossaryEducation,      meta: moduleMeta.glossary },
  projects:      { ...projectsEducation,      meta: moduleMeta.projects },
};

// ── Public API ───────────────────────────────────────────────────────────────

export function getPageContent(slug: string): PageEducation | null {
  return contentMap[slug] ?? null;
}

/** All modules sorted by learning-path order */
export function getAllModules(): PageEducation[] {
  return Object.values(contentMap).sort(
    (a, b) => (a.meta?.order ?? 99) - (b.meta?.order ?? 99)
  );
}

/** Learning-path modules (excludes reference modules like glossary) */
export function getLearningPath(): PageEducation[] {
  return getAllModules().filter((m) => !m.meta?.isReference);
}

/** Reference modules only */
export function getReferenceModules(): PageEducation[] {
  return getAllModules().filter((m) => m.meta?.isReference);
}

export type { PageEducation, EducationSection, ModuleMeta, Difficulty } from "./types";
