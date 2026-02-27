/**
 * Typed wrappers for Prisma JSON fields.
 *
 * Prisma types JSON columns as `JsonValue` which is essentially `unknown`.
 * These helpers cast raw Prisma results into our domain types so consumers
 * don't need to repeat the same `as` casts everywhere.
 */

import type {
  NodeWithSceneries,
  ProjectData,
  DistributionShape,
  DynamicYear,
} from "./formula/types";

// ── Raw Prisma shapes (what Prisma gives us) ───────────────────────────

/** Minimal Prisma node shape — the fields we need to cast. */
interface RawPrismaNode {
  id: string;
  projectId: string;
  parentNodeId: string | null;
  tier: number;
  name: string;
  description: string | null;
  type: string;
  distributionShape: unknown;
  unit: string | null;
  formula: unknown;
  newFormula: unknown;
  hiddenTable: boolean;
  hiddenNode: boolean;
  status: number;
  defaultYear: number | null;
  lineColor: string | null;
  defaultGrowth: number | null;
  defaultGrowthPercentage: number | null;
  sceneries: RawPrismaScenery[];
  [key: string]: unknown;
}

interface RawPrismaScenery {
  id: string;
  nodeId: string;
  name: string;
  years: unknown;
  dynamicYears: unknown;
  status: number;
  [key: string]: unknown;
}

export interface RawPrismaProject {
  id: string;
  yearFrom: number;
  yearTo: number;
  sceneryNames: unknown;
  position: unknown;
  zoom: number | null;
  defaultYear: number | null;
  defaultGrowthPercentage: number | null;
  [key: string]: unknown;
}

// ── Typed output shapes ─────────────────────────────────────────────────

export interface TypedProject {
  sceneryNames: string[];
  position: Record<string, { x: number; y: number }> | null;
}

// ── Wrapper functions ───────────────────────────────────────────────────

/**
 * Cast a raw Prisma project's JSON fields to typed values.
 * Returns the original project object augmented with typed fields.
 */
export function typedProject<T extends RawPrismaProject>(
  raw: T
): T & TypedProject {
  return {
    ...raw,
    sceneryNames: (raw.sceneryNames as string[]) ?? [],
    position:
      (raw.position as Record<string, { x: number; y: number }>) ?? null,
  };
}

/**
 * Map raw Prisma nodes (with sceneries) to typed NodeWithSceneries[].
 * This is the 12-line mapping block that was copy-pasted in 6+ places.
 */
export function typedNodes(rawNodes: RawPrismaNode[]): NodeWithSceneries[] {
  return rawNodes.map((n) => ({
    ...n,
    type: n.type as "CONSTANT" | "VARIABLE",
    formula: (n.formula as (number | string)[] | null) ?? null,
    newFormula: n.newFormula ?? null,
    distributionShape:
      (n.distributionShape as DistributionShape[] | null) ?? null,
    sceneries: n.sceneries.map((s) => ({
      ...s,
      years: (s.years as Record<string, number>) ?? {},
      dynamicYears: (s.dynamicYears as DynamicYear[] | null) ?? null,
    })),
  }));
}

/**
 * Build a ProjectData object from a raw Prisma project.
 * ProjectData is the subset needed by formula/simulation engines.
 */
export function toProjectData(raw: RawPrismaProject): ProjectData {
  return {
    id: raw.id,
    yearFrom: raw.yearFrom,
    yearTo: raw.yearTo,
    sceneryNames: (raw.sceneryNames as string[]) ?? [],
    defaultYear: raw.defaultYear,
    defaultGrowthPercentage: raw.defaultGrowthPercentage,
  };
}
