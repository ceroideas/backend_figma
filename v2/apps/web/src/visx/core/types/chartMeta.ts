import type { ExportRow } from './chart';
import type { ChartRecommendation } from './recommendation';
import type { ChartResolver } from './chartResolver';
import type { DataShapeId } from '../data/types';

/**
 * Canonical chart type — the visual geometry / rendering primitive.
 * Based on the standard data-visualization taxonomy.
 */
export type ChartCategory =
  | 'alluvial-diagram'
  | 'area-chart'
  | 'bar-chart'
  | 'barcode-chart'
  | 'beeswarm'
  | 'box-plot'
  | 'bubble-chart'
  | 'bump-chart'
  | 'calendar'
  | 'cartogram'
  | 'chord-diagram'
  | 'connected-scatter-plot'
  | 'density-plot'
  | 'donut-chart'
  | 'dot-plot'
  | 'dumbbell-chart'
  | 'force-directed-graph'
  | 'frequency-trails'
  | 'gantt-chart'
  | 'glyph-chart'
  | 'heatmap'
  | 'histogram'
  | 'horizon-graph'
  | 'line-chart'
  | 'mosaic-plot'
  | 'network-graph'
  | 'organogram'
  | 'packed-bubble-chart'
  | 'parallel-coordinates'
  | 'parallel-sets'
  | 'pictogram'
  | 'pie-chart'
  | 'pyramid-chart'
  | 'radar-chart'
  | 'sankey-diagram'
  | 'scatter-plot'
  | 'slope-chart'
  | 'small-multiples'
  | 'spiral-chart'
  | 'square-pie-chart'
  | 'stacked-area-chart'
  | 'stacked-bar-chart'
  | 'step-chart'
  | 'streamgraph'
  | 'strip-plot'
  | 'timeline'
  | 'treemap'
  | 'unit-chart'
  | 'venn-diagram'
  | 'voronoi-diagram';

/**
 * What analytical question does the chart answer?
 *
 * - component:   What % of total?
 * - item:        Which is bigger?
 * - time-series: How did it change?
 * - frequency:   How is it distributed?
 * - correlation: Are they related?
 * - flow:        How does it move through stages?
 * - network:     How is it connected?
 * - hierarchy:   How is it structured?
 * - framework:   Where does it position strategically?
 */
export type ComparisonType =
  | 'component'
  | 'item'
  | 'time-series'
  | 'frequency'
  | 'correlation'
  | 'flow'
  | 'network'
  | 'hierarchy'
  | 'framework';

/* ── Performance profile ─────────────────────────────────────────────── */

export type RenderTech = 'svg' | 'canvas' | 'hybrid';
export type ComplexityLevel = 'low' | 'medium' | 'high';
export interface PerformanceProfile {
  maxItems: number;
  renderTech: RenderTech;
  complexity: ComplexityLevel;
}

/* ── Accessibility metadata ──────────────────────────────────────────── */

export type ScreenReaderStrategy = 'summary' | 'table' | 'live-region';
export type ColorSafeMode = 'pattern' | 'label' | 'shape';
export interface A11yMeta {
  screenReaderStrategy: ScreenReaderStrategy;
  colorSafeModes: ColorSafeMode[];
  reducedMotionSupport: boolean;
  keyboardNavigable: boolean;
}

/* ── Missing data handling ───────────────────────────────────────────── */

export type MissingnessStrategy = 'none' | 'gap' | 'interpolate' | 'zero-fill' | 'skip';

export interface ChartMeta {
  /** URL slug: 'area', 'stackedbar' */
  id: string;
  /** Canonical chart type — the visual geometry */
  category: ChartCategory;
  /** What analytical question(s) does this chart answer? */
  comparison: ComparisonType[];
  /** Display title: 'Monthly Revenue' */
  title: string;
  /** Description shown on card */
  subtitle: string;
  /** PascalCase export name: 'AreaChart' */
  componentName: string;
  /** Returns flat rows for CSV/XLS export */
  getData: () => ExportRow[];
  /** Multi-section data views (e.g. WaterfallChart) */
  getDataSections?: () => Array<{ label: string; data: ExportRow[] }>;
  /** AI description for Tambo integration (opt-in) */
  tamboDescription?: string;
  /** Tags for filtering/grouping */
  tags?: string[];
  /** Display sort order (lower = first, default 100) */
  order?: number;
  /** Grid layout hints */
  gridLayout?: {
    fullWidth?: boolean;
    tall?: boolean;
  };
  /** Recommendation engine fitness metadata */
  recommendation?: ChartRecommendation;
  /** Data shape for schema-driven parsing (see src/data/schemas.ts) */
  dataShape?: DataShapeId;
  /** Chart has been fully migrated to shared utilities and manually reviewed */
  reviewed?: boolean;
  /** Performance characteristics for large-data guidance */
  performanceProfile?: PerformanceProfile;
  /** Accessibility metadata */
  a11y?: A11yMeta;
  /** How the chart handles missing/null data values */
  missingness?: MissingnessStrategy;
  /** Zod-based input schema for the AI chat system — defines minimal columns the LLM should provide */
  resolver?: ChartResolver;
}
