export interface EducationSection {
  id: string;
  title: string;
  content: string;
}

export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface ModuleMeta {
  /** Display order in the learning path (0-indexed) */
  order: number;
  /** Lucide icon name — resolved to component at render time */
  iconName: string;
  /** Estimated reading time in minutes */
  estimatedMinutes: number;
  /** Module difficulty */
  difficulty: Difficulty;
  /** Hue offset from base teal for per-card color variation (0–30) */
  hue: number;
  /** Reference module (glossary) vs learning step */
  isReference?: boolean;
}

export interface PageEducation {
  pageSlug: string;
  title: string;
  subtitle: string;
  sections: EducationSection[];
  crystalBallNote?: string;
  meta?: ModuleMeta;
}
