import type { ChartMeta } from '../types/chartMeta';
import type { ChartProps } from '../types/chart';

// Vite eager glob — returns {} in Next.js/webpack where import.meta.glob is unavailable
const metaModules: Record<string, { meta: ChartMeta }> =
  typeof import.meta.glob === 'function'
    ? import.meta.glob<{ meta: ChartMeta }>('../../charts/*/*.meta.ts', { eager: true })
    : {};

const componentModules: Record<string, Record<string, React.ComponentType<ChartProps>>> =
  typeof import.meta.glob === 'function'
    ? import.meta.glob<Record<string, React.ComponentType<ChartProps>>>('../../charts/*/*.tsx', { eager: true })
    : {};

/**
 * A chart entry resolved by the auto-discovery registry.
 * Contains the metadata, the React component, and the folder name for import paths.
 */
export interface ResolvedChart {
  meta: ChartMeta;
  Component: React.ComponentType<ChartProps>;
  /** Folder name derived from glob path, e.g. 'AreaChart' */
  folderName: string;
}

// Build registry by matching meta → component via file path
const charts: ResolvedChart[] = [];

for (const [path, mod] of Object.entries(metaModules)) {
  try {
    if (!mod?.meta?.componentName) continue;
    const tsxPath = path.replace('.meta.ts', '.tsx');
    const compMod = componentModules[tsxPath];
    if (!compMod) continue;

    const Component = compMod[mod.meta.componentName] as React.ComponentType<ChartProps> | undefined;
    if (!Component) continue;

    // Extract folder name: '../../charts/AreaChart/AreaChart.meta.ts' → 'AreaChart'
    const segments = path.split('/');
    const folderName = segments[segments.length - 2];

    charts.push({ meta: mod.meta, Component, folderName });
  } catch (e) {
    console.warn(`[chartRegistry] Failed to load chart from ${path}:`, e);
  }
}

// Detect duplicate chart IDs
const seen = new Set<string>();
for (const c of charts) {
  if (seen.has(c.meta.id)) {
    console.error(`[chartRegistry] Duplicate chart ID: "${c.meta.id}"`);
  }
  seen.add(c.meta.id);
}

// Stable sort: by order ascending, then by id alphabetically as tie-breaker
charts.sort((a, b) => (a.meta.order ?? 100) - (b.meta.order ?? 100) || a.meta.id.localeCompare(b.meta.id));

/** Returns all discovered charts, sorted by `meta.order` (ascending). */
export const getAllCharts = (): ResolvedChart[] => charts;

/** Returns charts where `meta.reviewed` is true. */
export const getReviewedCharts = (): ResolvedChart[] => charts.filter((c) => c.meta.reviewed);

/** Returns charts where `meta.reviewed` is falsy. */
export const getUnreviewedCharts = (): ResolvedChart[] => charts.filter((c) => !c.meta.reviewed);

/** Finds a chart by its `meta.id` slug (e.g. `'bar'`, `'stacked-area'`). */
export const getChartById = (id: string) => charts.find((c) => c.meta.id === id);

/** Returns an array of all chart id slugs. */
export const getAllChartIds = (): string[] => charts.map((c) => c.meta.id);

/** Returns charts that have a `recommendation` profile (used by the AI scoring engine). */
export const getRecommendableCharts = () => charts.filter((c) => c.meta.recommendation);
