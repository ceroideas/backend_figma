/* ─────────────────────────── Cookbook Data ─────────────────────────── */
/* Dynamic reference data — imports actual runtime values where possible */

import { FACTORIES, DATA_PATTERNS, THEME_LAYERS } from './docs.data';

// ── Dynamic imports: actual runtime values ──────────────────────────
import { THEME_REGISTRY } from '@core/theme';
import { tokens } from '@core/theme/tokens';
import { chartTheme } from '@core/theme/chartTheme';
import { categoricalColors, sequentialColors } from '@core/theme/colorScales';
import { MOTION_FACTORY_META } from '@core/utils/motionFactoryMeta';
import { ANNOTATION_TYPE_META, ANNOTATION_SHARED_FIELDS as _ANNOTATION_SHARED_FIELDS, COORD_SYSTEM_META } from '@core/types/annotationMeta';
import { EXPORT_FORMAT_META } from '../lib/exportMeta';

// Re-export for convenience
export { FACTORIES, DATA_PATTERNS, THEME_LAYERS };

/* ═══════════════════ Theme Variants (DYNAMIC) ═══════════════════ */

export interface ThemeVariant {
  id: string;
  name: string;
  desc: string;
  bg: string;
  surface: string;
  accent: string;
  series: string[];
}

/** Derived from actual theme files — changes in theme sources auto-reflect here */
export const THEME_VARIANTS: ThemeVariant[] = THEME_REGISTRY.map((t) => ({
  id: t.id,
  name: t.name,
  desc: t.desc,
  bg: t.tokens.colors.bg,
  surface: t.tokens.colors.surface,
  accent: t.tokens.colors.accent,
  series: t.seriesPalette,
}));

/* ═══════════════════ Design Tokens Reference (DYNAMIC) ═══════════════════ */

export interface TokenCategory {
  label: string;
  entries: { key: string; value: string; preview?: 'color' | 'shadow' }[];
}

function buildTokenCategories(t: typeof tokens): TokenCategory[] {
  return [
    {
      label: 'Semantic Colors',
      entries: [
        { key: 'colors.bg', value: t.colors.bg, preview: 'color' },
        { key: 'colors.surface', value: t.colors.surface, preview: 'color' },
        { key: 'colors.accent', value: t.colors.accent, preview: 'color' },
        { key: 'colors.textPrimary', value: t.colors.textPrimary, preview: 'color' },
        { key: 'colors.textSecondary', value: t.colors.textSecondary, preview: 'color' },
        { key: 'colors.textMuted', value: t.colors.textMuted, preview: 'color' },
        { key: 'colors.border', value: t.colors.border, preview: 'color' },
        { key: 'colors.positive', value: t.colors.positive, preview: 'color' },
        { key: 'colors.negative', value: t.colors.negative, preview: 'color' },
        { key: 'colors.warning', value: t.colors.warning, preview: 'color' },
      ],
    },
    {
      label: 'Spacing',
      entries: Object.entries(t.spacing).map(([k, v]) => ({
        key: `spacing.${k}`,
        value: `${v}px`,
      })),
    },
    {
      label: 'Radii',
      entries: Object.entries(t.radii).map(([k, v]) => ({
        key: `radii.${k}`,
        value: `${v}px`,
      })),
    },
    {
      label: 'Typography',
      entries: Object.entries(t.fonts).map(([k, v]) => ({
        key: `fonts.${k}`,
        value: v,
      })),
    },
    {
      label: 'Shadows',
      entries: [
        { key: 'shadows.card', value: t.shadows.card, preview: 'shadow' as const },
        { key: 'shadows.dropdown', value: t.shadows.dropdown, preview: 'shadow' as const },
        { key: 'shadows.tooltip', value: t.shadows.tooltip, preview: 'shadow' as const },
        { key: 'shadows.modal', value: t.shadows.modal, preview: 'shadow' as const },
      ],
    },
  ];
}

/** Derived from actual tokens object — new tokens auto-appear */
export const TOKEN_CATEGORIES: TokenCategory[] = buildTokenCategories(tokens);

/* ═══════════════════ Chart Theme Defaults (DYNAMIC) ═══════════════════ */

function buildChartThemeDefaults(ct: typeof chartTheme) {
  return [
    { key: 'margin', value: JSON.stringify(ct.margin) },
    { key: 'axis.tickLabelFontSize', value: String(ct.axis.tickLabelFontSize) },
    { key: 'axis.labelFontSize', value: String(ct.axis.labelFontSize) },
    { key: 'axis.baselineStroke', value: ct.axis.baselineStroke },
    { key: 'axis.baselineWidth', value: String(ct.axis.baselineWidth) },
    { key: 'grid.stroke', value: ct.grid.stroke },
    { key: 'grid.strokeDasharray', value: `'${ct.grid.strokeDasharray}'` },
    { key: 'tooltip.borderRadius', value: String(ct.tooltip.borderRadius) },
    { key: 'tooltip.fontSize', value: String(ct.tooltip.fontSize) },
  ];
}

/** Derived from actual chartTheme — changes auto-reflect */
export const CHART_THEME_DEFAULTS = buildChartThemeDefaults(chartTheme);

/* ═══════════════════ Color Scales (DYNAMIC) ═══════════════════ */

export interface ColorScale {
  name: string;
  colors: string[];
  desc: string;
}

function buildColorScales(
  categorical: string[],
  sequential: typeof sequentialColors,
): ColorScale[] {
  return [
    {
      name: `Categorical (${categorical.length})`,
      desc: 'Default series palette \u2014 visually distinct colors for categorical data.',
      colors: [...categorical],
    },
    {
      name: 'Sequential Blue',
      desc: 'Single-hue blue ramp for ordered data (low \u2192 high).',
      colors: [...sequential.blue],
    },
    {
      name: 'Sequential Teal',
      desc: 'Single-hue teal ramp for ordered data.',
      colors: [...sequential.teal],
    },
    {
      name: 'Sequential Emerald',
      desc: 'Single-hue green ramp for ordered data.',
      colors: [...sequential.emerald],
    },
    {
      name: 'Sequential Amber',
      desc: 'Single-hue amber ramp for ordered data.',
      colors: [...sequential.amber],
    },
    {
      name: 'Heat',
      desc: 'Multi-hue diverging scale for heatmaps and density plots.',
      colors: [...sequential.heat],
    },
  ];
}

/** Derived from actual colorScales — new scales auto-appear */
export const COLOR_SCALES: ColorScale[] = buildColorScales(categoricalColors, sequentialColors);

/* ═══════════════════ Data Shape Categories (curated) ═══════════════════ */

export interface DataShapeExample {
  id: string;
  name: string;
  color: string;
  desc: string;
  charts: string;
  columns: string[];
  rows: Record<string, string | number>[];
  code: string;
}

export const DATA_SHAPES: DataShapeExample[] = [
  {
    id: 'categorical',
    name: 'Categorical',
    color: '#014d64',
    desc: 'Named categories with numeric values — the most common shape. One string column for labels, one numeric column for values.',
    charts: 'BarChart, DonutChart, PieChart, FunnelChart, PyramidChart, WaffleChart, LollipopChart, HorizontalBarChart, ProgressChart, PictogramChart',
    columns: ['name', 'value'],
    rows: [
      { name: 'Engineering', value: 12500 },
      { name: 'Marketing', value: 8200 },
      { name: 'Design', value: 6100 },
    ],
    code: `// ExportRow[] for categorical charts:
[
  { Department: "Engineering", Value: 12500 },
  { Department: "Marketing",  Value: 8200 },
  { Department: "Design",     Value: 6100 },
]`,
  },
  {
    id: 'timeseries',
    name: 'Time Series',
    color: '#01a2d9',
    desc: 'Date-indexed sequential data with one or more numeric columns. Includes simple date+value and CalendarHeatmap.',
    charts: 'LineChart, AreaChart, BrushChart, HorizonChart, CalendarHeatmap, SparklineGrid',
    columns: ['date', 'value', 'value2'],
    rows: [
      { date: '2024-01', revenue: 42000, cost: 28000 },
      { date: '2024-02', revenue: 45200, cost: 29500 },
      { date: '2024-03', revenue: 48100, cost: 31000 },
    ],
    code: `// ExportRow[] for time series charts:
[
  { Date: "2024-01", Revenue: 42000, Cost: 28000 },
  { Date: "2024-02", Revenue: 45200, Cost: 29500 },
  { Date: "2024-03", Revenue: 48100, Cost: 31000 },
]`,
  },
  {
    id: 'ohlcv',
    name: 'OHLCV (Financial)',
    color: '#486b7a',
    desc: 'Open-High-Low-Close-Volume financial data. Each row is a trading period with 4-6 numeric fields.',
    charts: 'CandlestickChart, KagiChart, RenkoChart, PointFigureChart',
    columns: ['date', 'open', 'high', 'low', 'close', 'volume'],
    rows: [
      { date: '2024-01-02', open: 148.5, high: 152.3, low: 147.1, close: 151.8, volume: 42000 },
      { date: '2024-01-03', open: 151.8, high: 155.0, low: 150.2, close: 153.4, volume: 38000 },
    ],
    code: `// ExportRow[] for OHLCV charts:
[
  { Date: "2024-01-02", Open: 148.5, High: 152.3, Low: 147.1, Close: 151.8, Volume: 42000 },
  { Date: "2024-01-03", Open: 151.8, High: 155.0, Low: 150.2, Close: 153.4, Volume: 38000 },
]`,
  },
  {
    id: 'multiseries',
    name: 'Multi-Series',
    color: '#6794a7',
    desc: 'One label column plus multiple numeric series for grouped/stacked layouts. Extra numeric columns become series.',
    charts: 'StackedBarChart, GroupedBarChart, StackedAreaChart, StreamGraph, AreaBumpChart, RadarChart, SmallMultiples',
    columns: ['category', 'seriesA', 'seriesB', 'seriesC'],
    rows: [
      { Region: 'North', Q1: 120, Q2: 140, Q3: 160 },
      { Region: 'South', Q1: 90, Q2: 110, Q3: 130 },
      { Region: 'East', Q1: 150, Q2: 170, Q3: 190 },
    ],
    code: `// ExportRow[] for multi-series charts:
[
  { Region: "North", Q1: 120, Q2: 140, Q3: 160 },
  { Region: "South", Q1: 90,  Q2: 110, Q3: 130 },
  { Region: "East",  Q1: 150, Q2: 170, Q3: 190 },
]`,
  },
  {
    id: 'scatter',
    name: 'Scatter / Bubble',
    color: '#e3693b',
    desc: 'X-Y coordinate points with optional size and category. 2-4 numeric columns with an optional string grouping column.',
    charts: 'ScatterPlot, BubbleChart, ConnectedScatterPlot, HexbinPlot, ContourPlot',
    columns: ['x', 'y', 'size', 'category'],
    rows: [
      { Country: 'USA', GDP: 63543, LifeExp: 78.9, Population: 331000 },
      { Country: 'Japan', GDP: 40247, LifeExp: 84.6, Population: 126000 },
      { Country: 'Germany', GDP: 46232, LifeExp: 81.3, Population: 83000 },
    ],
    code: `// ExportRow[] for scatter/bubble charts:
// First string column → category, first 3 numeric columns → x, y, size
[
  { Country: "USA",     GDP: 63543, LifeExp: 78.9, Population: 331000 },
  { Country: "Japan",   GDP: 40247, LifeExp: 84.6, Population: 126000 },
  { Country: "Germany", GDP: 46232, LifeExp: 81.3, Population: 83000 },
]`,
  },
  {
    id: 'paired',
    name: 'Paired Comparison',
    color: '#9c6b30',
    desc: 'Two values per category for before/after or start/end comparisons.',
    charts: 'DumbbellChart, SlopeChart, DivergingBarChart, ErrorBarChart',
    columns: ['label', 'before', 'after'],
    rows: [
      { Department: 'Engineering', '2023 Score': 72, '2024 Score': 88 },
      { Department: 'Marketing', '2023 Score': 65, '2024 Score': 78 },
      { Department: 'Design', '2023 Score': 80, '2024 Score': 91 },
    ],
    code: `// ExportRow[] for paired comparison charts:
[
  { Department: "Engineering", "2023 Score": 72, "2024 Score": 88 },
  { Department: "Marketing",   "2023 Score": 65, "2024 Score": 78 },
  { Department: "Design",      "2023 Score": 80, "2024 Score": 91 },
]`,
  },
  {
    id: 'multimeasure',
    name: 'Multi-Measure',
    color: '#a0522d',
    desc: 'Single items with actual value, target, and benchmark ranges. Used for KPI and gauge-style charts.',
    charts: 'BulletChart, GaugeChart, ProgressChart, HarveyBallChart',
    columns: ['kpi', 'actual', 'target', 'poor', 'satisfactory', 'good'],
    rows: [
      { KPI: 'Revenue', Actual: 275, Target: 300, Poor: 150, Satisfactory: 225, Good: 300 },
      { KPI: 'Satisfaction', Actual: 4.2, Target: 4.5, Poor: 3.0, Satisfactory: 3.75, Good: 4.5 },
    ],
    code: `// ExportRow[] for multi-measure charts:
[
  { KPI: "Revenue",      Actual: 275, Target: 300, Poor: 150, Satisfactory: 225, Good: 300 },
  { KPI: "Satisfaction", Actual: 4.2, Target: 4.5, Poor: 3.0, Satisfactory: 3.75, Good: 4.5 },
]`,
  },
  {
    id: 'wide',
    name: 'Wide Multi-Dimensional',
    color: '#7e6bae',
    desc: 'Rows with many numeric dimensions (5+). One label + optional category column, remaining columns are parallel dimensions.',
    charts: 'ParallelCoordinates, RadarChart, ScatterMatrix',
    columns: ['name', 'category', 'dim1', 'dim2', 'dim3', 'dim4', 'dim5'],
    rows: [
      { Name: 'System A', Category: 'Cloud', Performance: 85, Reliability: 92, Cost: 70, Speed: 88, Scalability: 95 },
      { Name: 'System B', Category: 'OnPrem', Performance: 78, Reliability: 95, Cost: 45, Speed: 72, Scalability: 60 },
    ],
    code: `// ExportRow[] for wide multi-dimensional charts:
// First string column → label, optional second string → category
// All remaining numeric columns become parallel dimensions
[
  { Name: "System A", Category: "Cloud",  Performance: 85, Reliability: 92, Cost: 70, Speed: 88 },
  { Name: "System B", Category: "OnPrem", Performance: 78, Reliability: 95, Cost: 45, Speed: 72 },
]`,
  },
  {
    id: 'hierarchical',
    name: 'Hierarchical',
    color: '#3a9a6e',
    desc: 'Parent-child tree as flat rows. Each row has a name, parent reference, and leaf value. Internally rebuilt as nested tree.',
    charts: 'Treemap, SunburstChart, PackChart, IcicleChart, DendrogramChart',
    columns: ['name', 'parent', 'value'],
    rows: [
      { name: 'Tech', parent: '', value: 0 },
      { name: 'Frontend', parent: 'Tech', value: 4200 },
      { name: 'Backend', parent: 'Tech', value: 5800 },
    ],
    code: `// ExportRow[] for hierarchical charts:
// Flat parent-child rows → rebuilt as nested {name, children[]} tree
[
  { Name: "Tech",     Parent: "",     Value: 0 },
  { Name: "Frontend", Parent: "Tech", Value: 4200 },
  { Name: "Backend",  Parent: "Tech", Value: 5800 },
]`,
  },
  {
    id: 'flow',
    name: 'Flow / Network',
    color: '#5e4fa2',
    desc: 'Source-target pairs with weight — directed graph edges. ChordDiagram exports as edges but internally uses a full NxN matrix.',
    charts: 'SankeyChart, AlluvialChart, ArcDiagram, NetworkGraph, ChordDiagram',
    columns: ['source', 'target', 'value'],
    rows: [
      { source: 'A', target: 'X', value: 30 },
      { source: 'A', target: 'Y', value: 20 },
      { source: 'B', target: 'X', value: 50 },
    ],
    code: `// ExportRow[] for flow/network charts:
// ChordDiagram: exports edges but internally uses matrix[][] —
// fromExportRows() rebuilds the matrix from edge pairs
[
  { Source: "A", Target: "X", Value: 30 },
  { Source: "A", Target: "Y", Value: 20 },
  { Source: "B", Target: "X", Value: 50 },
]`,
  },
  {
    id: 'matrix',
    name: 'Matrix',
    color: '#d4a340',
    desc: 'Row-column-value triples for grid visualizations. Each row represents one cell in the grid.',
    charts: 'Heatmap, CorrelationMatrix, ConfusionMatrix',
    columns: ['row', 'col', 'value'],
    rows: [
      { row: 'Mon', col: '9am', value: 42 },
      { row: 'Mon', col: '10am', value: 78 },
      { row: 'Tue', col: '9am', value: 55 },
    ],
    code: `// ExportRow[] for matrix charts:
[
  { Row: "Mon", Col: "9am",  Value: 42 },
  { Row: "Mon", Col: "10am", Value: 78 },
  { Row: "Tue", Col: "9am",  Value: 55 },
]`,
  },
  {
    id: 'temporal-range',
    name: 'Temporal Range',
    color: '#2d6a4f',
    desc: 'Named items with start/end dates and optional progress. Each row spans a time period.',
    charts: 'GanttChart, SpanChart, MilestoneTimelineChart',
    columns: ['task', 'phase', 'start', 'end', 'progress'],
    rows: [
      { Task: 'Design', Phase: 'Planning', Start: '2024-01-01', End: '2024-02-15', 'Progress (%)': 100 },
      { Task: 'Build', Phase: 'Dev', Start: '2024-02-01', End: '2024-05-30', 'Progress (%)': 65 },
    ],
    code: `// ExportRow[] for temporal range charts:
[
  { Task: "Design", Phase: "Planning", Start: "2024-01-01", End: "2024-02-15", "Progress (%)": 100 },
  { Task: "Build",  Phase: "Dev",      Start: "2024-02-01", End: "2024-05-30", "Progress (%)": 65 },
]`,
  },
  {
    id: 'statistical',
    name: 'Statistical',
    color: '#c15a50',
    desc: 'Multiple observations per group for distribution analysis. The chart aggregates (quartiles, density, bins).',
    charts: 'BoxPlotChart, ViolinChart, RidgelineChart, Histogram, StripPlot, BeeswarmPlot',
    columns: ['group', 'value'],
    rows: [
      { group: 'Control', value: 23.4 },
      { group: 'Control', value: 27.1 },
      { group: 'Treatment', value: 31.8 },
    ],
    code: `// ExportRow[] for statistical charts:
// Multiple rows per group — the chart aggregates
[
  { Group: "Control",   Value: 23.4 },
  { Group: "Control",   Value: 27.1 },
  { Group: "Treatment", Value: 31.8 },
  { Group: "Treatment", Value: 35.2 },
]`,
  },
  {
    id: 'geographic',
    name: 'Geographic',
    color: '#b85e80',
    desc: 'Latitude/longitude coordinates with numeric value for map-based charts.',
    charts: 'CartogramChart, ProportionalSymbolMap',
    columns: ['name', 'lat', 'lon', 'value'],
    rows: [
      { name: 'NYC', lat: 40.71, lon: -74.01, value: 8300 },
      { name: 'LA', lat: 34.05, lon: -118.24, value: 3900 },
    ],
    code: `// ExportRow[] for geographic charts:
[
  { Name: "NYC", Lat: 40.71, Lon: -74.01, Value: 8300 },
  { Name: "LA",  Lat: 34.05, Lon: -118.24, Value: 3900 },
]`,
  },
  {
    id: 'framework',
    name: 'Framework / Strategy',
    color: '#cc7a3c',
    desc: 'Business framework charts — each has a unique data model. These use specialized structures that vary by chart type.',
    charts: 'BCGMatrix, AnsoffMatrix, SwotMatrix, StrategyCanvas, PerceptualMap',
    columns: ['varies by chart'],
    rows: [
      { Unit: 'Product A', 'Market Share': 0.35, 'Growth Rate': 0.12, Revenue: 50 },
      { Unit: 'Product B', 'Market Share': 0.08, 'Growth Rate': 0.25, Revenue: 20 },
    ],
    code: `// Each framework chart has its own ExportRow shape:
//
// BCGMatrix:       { Unit, Market Share, Growth Rate, Revenue }
// AnsoffMatrix:    { Strategy, Description, Risk, Row, Col }
// SwotMatrix:      { Quadrant, Item }  (one row per text item)
// StrategyCanvas:  { Factor, CompetitorA, CompetitorB, ... }
// PerceptualMap:   { Brand, X, Y }`,
  },
];

/* ═══════════════════ Code Snippets (curated) ═══════════════════ */

export const THEME_USAGE_SNIPPET = `import { ThemeProvider, useTheme } from './theme/ThemeContext';

// Wrap your app
<ThemeProvider defaultTheme="economist">
  <App />
</ThemeProvider>

// Access in any component
function MyChart() {
  const { tokens, chartTheme, seriesPalette, setTheme } = useTheme();

  return (
    <svg>
      <rect fill={seriesPalette[0]} /> {/* First series color */}
      <text fill={tokens.colors.textPrimary}>Label</text>
    </svg>
  );
}`;

export const THEME_OVERRIDE_SNIPPET = `// Override just one property via deepMerge
import { deepMerge } from './playground/utils/deepMerge';

const customTokens = deepMerge(economistTokens, {
  colors: {
    series: { blue: '#2563eb' },  // only change blue
  },
});
// All other 11 series colors remain unchanged`;

export const EXTERNAL_DATA_SNIPPET = `// Pass external data to any chart via the externalData prop
const myData: ExportRow[] = [
  { Department: "Engineering", Revenue: 12500, Budget: 15000 },
  { Department: "Marketing",  Revenue: 8200,  Budget: 9000 },
];

<BarChart
  width={600}
  height={400}
  externalData={myData}  // triggers resolveData(myData)
/>`;

export const RESOLVE_DATA_SNIPPET = `// The resolveData pipeline inside every chart:
//
// 1. Check for external data
// 2. If present \u2192 fromExportRows(rows) \u2192 typed datum[]
// 3. If absent \u2192 use static default data
// 4. Compute domains from whichever data source

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : barData;
  return {
    barData: data,
    xDomain: data.map(getName),
    yDomain: padDomainFromZero(Math.max(...data.map(getValue))),
  };
}`;

export const ROW_MAPPING_SNIPPET = `// Column detection cascade:
//
// 1. Exact match (case-insensitive)
//    findColumn(rows, ['revenue']) \u2192 "Revenue" \u2713
//
// 2. Substring match (either direction)
//    findColumn(rows, ['value']) \u2192 "Total Value" \u2713
//
// 3. Positional fallback (first numeric column)
//    findNumericColumn(rows) \u2192 first column with numbers`;

export const MOTION_USAGE_SNIPPET = `// Every chart's .motion.ts follows this pattern:
import { createStaggerScale } from '../../../lib/motionFactories';
import type { MotionParams } from '../../../lib/motionFactories';

// Factory for dynamic params (Playground use)
export function createBarChartMotion(params?: MotionParams) {
  const barVariants = createStaggerScale({
    prop: 'scaleY',
    origin: 'bottom',
    duration: params?.duration ?? 0.5,
    stagger: params?.stagger ?? 0.06,
  });
  return { barVariants };
}

// Static defaults for zero-config usage
const __defaults = createBarChartMotion();
export const barVariants = __defaults.barVariants;`;

export const MOTION_OVERRIDE_SNIPPET = `// Override animation params at runtime
<BarChart
  width={600}
  height={400}
  motionOverrides={{
    barVariants: createStaggerScale({
      prop: 'scaleY',
      origin: 'bottom',
      duration: 1.2,     // slower
      stagger: 0.12,     // more delay between bars
    }),
  }}
/>`;

/* ═══════════════════ Motion Factories (from metadata) ═══════════════════ */

export interface FactoryParam {
  name: string;
  type: string;
  default: string;
}

export interface MotionFactoryDetail {
  id: string;
  name: string;
  color: string;
  animationType: string;
  chartCount: string;
  desc: string;
  usedBy: string;
  params: FactoryParam[];
  code: string;
}

/** Re-exported from motionFactoryMeta — single source of truth */
export const MOTION_FACTORIES: MotionFactoryDetail[] = MOTION_FACTORY_META.map((m) => ({
  id: m.id,
  name: m.name,
  color: m.color,
  animationType: m.animationType,
  chartCount: m.chartCount,
  desc: m.desc,
  usedBy: m.usedBy,
  params: m.params,
  code: m.example,
}));

/* ═══════════════════ Annotation Types (from metadata) ═══════════════════ */

export interface AnnotationTypeRef {
  id: string;
  name: string;
  color: string;
  desc: string;
  fields: { name: string; type: string; required: boolean; desc: string }[];
  code: string;
}

/** Re-exported from annotationMeta — single source of truth */
export const ANNOTATION_TYPES: AnnotationTypeRef[] = ANNOTATION_TYPE_META.map((a) => ({
  id: a.id,
  name: a.name,
  color: a.color,
  desc: a.desc,
  fields: a.fields,
  code: a.example,
}));

export const ANNOTATION_SHARED_FIELDS = _ANNOTATION_SHARED_FIELDS;

export const ANNOTATION_USAGE_SNIPPET = `import { AnnotationLayer } from '@core/components';
import type { Annotation, CoordinateResolver } from '@core/types/annotation';

// Build a resolver from your chart's scales
const resolver: CoordinateResolver = {
  coordSystem: 'cartesian',
  innerWidth, innerHeight,
  resolveX: (val) => xScale(String(val)),
  resolveY: (val) => yScale(val),
};

// Define annotations
const annotations: Annotation[] = [
  { id: '1', type: 'line', orientation: 'horizontal',
    value: 35000, label: 'Target', color: '#3a9a6e' },
  { id: '2', type: 'point', x: '2024-06', y: 48100,
    label: 'Peak', marker: 'circle', color: '#e3120b' },
];

// Render inside your SVG Group
<AnnotationLayer
  annotations={annotations}
  resolver={resolver}
  animate={true}
/>`;

export const COORD_SYSTEMS = COORD_SYSTEM_META;

/* ═══════════════════ Tooltip & Legend (curated) ═══════════════════ */

export const TOOLTIP_CONFIG = [
  { key: 'tooltip.bg', value: 'tokens.colors.surface', desc: 'Background color' },
  { key: 'tooltip.border', value: 'tokens.colors.border', desc: 'Border color' },
  { key: 'tooltip.color', value: 'tokens.colors.textPrimary', desc: 'Text color' },
  { key: 'tooltip.fontSize', value: '13', desc: 'Font size' },
  { key: 'tooltip.fontFamily', value: 'tokens.fonts.ui', desc: 'Font family' },
  { key: 'tooltip.borderRadius', value: '2', desc: 'Corner radius' },
  { key: 'tooltip.boxShadow', value: '0 1px 6px rgba(0,0,0,0.12)', desc: 'Drop shadow' },
];

export const TOOLTIP_USAGE_SNIPPET = `import { useTooltip, TooltipWithBounds } from '@visx/tooltip';
import { localPoint } from '@visx/event';
import { getTooltipStyles } from './theme/tooltipStyles';

const { tooltipData, tooltipLeft, tooltipTop,
        tooltipOpen, showTooltip, hideTooltip } = useTooltip();

const tooltipStyle = getTooltipStyles(chartTheme);

// On mouse move:
const point = localPoint(event);
showTooltip({
  tooltipData: { name: d.name, value: d.value },
  tooltipLeft: point.x + 10,
  tooltipTop: point.y - 10,
});

// Render:
{tooltipOpen && (
  <TooltipWithBounds
    left={tooltipLeft} top={tooltipTop}
    style={tooltipStyle}
  >
    <strong>{tooltipData.name}</strong>: {tooltipData.value}
  </TooltipWithBounds>
)}`;

export const LEGEND_USAGE_SNIPPET = `import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';

const [visible, setVisible] = useState(new Set(['a', 'b', 'c']));

const items: LegendItem[] = [
  { key: 'a', label: 'Product A', color: '#014d64' },
  { key: 'b', label: 'Product B', color: '#01a2d9' },
  { key: 'c', label: 'Product C', color: '#3a9a6e' },
];

<InteractiveLegend
  items={items}
  isVisible={(key) => visible.has(key)}
  onToggle={(key) => {
    const next = new Set(visible);
    next.has(key) ? next.delete(key) : next.add(key);
    setVisible(next);
  }}
/>`;

export const AXIS_USAGE_SNIPPET = `import { AxisBottom, AxisLeft } from '@visx/axis';
import { GridRows } from '@visx/grid';

// Axis config comes from chartTheme (via .styles.ts spread)
const { axis, grid } = mergedStyles;

<GridRows
  scale={yScale} width={innerWidth}
  stroke={grid.stroke}
  strokeOpacity={grid.strokeOpacity}
  strokeDasharray={grid.strokeDasharray}
/>

<AxisBottom
  scale={xScale} top={innerHeight}
  stroke={axis.baselineStroke}
  strokeWidth={axis.baselineWidth}
  tickStroke={axis.tickStroke}
  tickLength={axis.tickLength}
  tickLabelProps={() => ({
    fill: axis.tickLabelColor,
    fontSize: axis.tickLabelFontSize,
    fontFamily: axis.tickLabelFontFamily,
    textAnchor: 'middle',
  })}
/>

<AxisLeft
  scale={yScale}
  stroke="transparent"
  tickStroke={axis.tickStroke}
  tickLength={axis.tickLength}
  tickLabelProps={() => ({
    fill: axis.tickLabelColor,
    fontSize: axis.tickLabelFontSize,
    fontFamily: axis.tickLabelFontFamily,
    textAnchor: 'end',
    dy: '0.33em',
  })}
/>`;

/* ═══════════════════ Export Services (from metadata) ═══════════════════ */

export interface ExportFormat {
  id: string;
  name: string;
  color: string;
  desc: string;
  file: string;
  signature: string;
  code: string;
}

/** Re-exported from exportMeta — single source of truth */
export const EXPORT_FORMATS: ExportFormat[] = EXPORT_FORMAT_META.map((e) => ({
  id: e.id,
  name: e.name,
  color: e.color,
  desc: e.desc,
  file: e.file,
  signature: e.signature,
  code: e.example,
}));

export const EXPORT_HEADER_SNIPPET = `// ExportHeader interface \u2014 shared by PNG and SVG exports
interface ExportHeader {
  title: string;
  subtitle?: string;
  fontFamily?: string;
  titleColor?: string;
  subtitleColor?: string;
  accentColor?: string;      // Left accent bar color
  backgroundColor?: string;  // PNG only
}`;

export const IMPORT_SNIPPET = `import { importXls } from './lib/importXls';
import { importJson } from './lib/importJson';

// XLS/XLSX import
const file = inputRef.current.files[0];
const rows: ExportRow[] = await importXls(file);

// JSON import
const rows: ExportRow[] = await importJson(file);

// Pass to any chart
<BarChart externalData={rows} />`;

/* ═══════════════════ Playground (curated) ═══════════════════ */

export const CONTROL_TYPES = [
  {
    id: 'color',
    name: 'Color Picker',
    color: '#e3120b',
    desc: 'Hex color input with preset swatches from theme series palette.',
    code: `{ key: 'bar.primary', label: 'Bar color',
  category: 'Colors', type: 'color' }`,
  },
  {
    id: 'number',
    name: 'Slider',
    color: '#01a2d9',
    desc: 'Range slider with min/max/step. Numeric input for precise values.',
    code: `{ key: 'bar.borderRadius', label: 'Corner radius',
  category: 'Layout', type: 'number',
  min: 0, max: 16, step: 1 }`,
  },
  {
    id: 'toggle',
    name: 'Toggle',
    color: '#3a9a6e',
    desc: 'Boolean on/off switch with animated transition.',
    code: `{ key: 'grid.visible', label: 'Show grid',
  category: 'Layout', type: 'toggle' }`,
  },
  {
    id: 'dropdown',
    name: 'Dropdown',
    color: '#7e6bae',
    desc: 'Segmented buttons for 2-4 options, native select for more.',
    code: `{ key: 'bar.orientation', label: 'Orientation',
  category: 'Layout', type: 'dropdown',
  options: [
    { label: 'Vertical', value: 'vertical' },
    { label: 'Horizontal', value: 'horizontal' },
  ] }`,
  },
];

export const SCHEMA_SNIPPET = `// Every chart can have a .schema.ts for Playground controls
import type { ChartSchema } from '../../../types/playground';

export const barSchema: ChartSchema = {
  chartType: 'bar',

  // Style controls \u2192 deepMerge onto chart styles
  styleControls: [
    { key: 'bar.primary', label: 'Bar color',
      category: 'Colors', type: 'color' },
    { key: 'bar.gap', label: 'Bar gap',
      category: 'Layout', type: 'number', min: 0, max: 20 },
    { key: 'margin.top', label: 'Top margin',
      category: 'Layout', type: 'number', min: 0, max: 80 },
  ],

  // Motion controls \u2192 passed to buildVariants()
  motionControls: [
    { key: 'motion.duration', label: 'Duration',
      category: 'Animation', type: 'number', min: 0.1, max: 3 },
    { key: 'motion.stagger', label: 'Stagger',
      category: 'Animation', type: 'number', min: 0, max: 0.3 },
  ],

  // Converts flat motion params \u2192 Framer Motion Variants
  buildVariants: (params) => ({
    barVariants: {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transition: {
          delay: i * ((params.stagger as number) ?? 0.06),
          duration: (params.duration as number) ?? 0.5,
        },
      }),
    },
  }),
};`;

export const PLAYGROUND_PIPELINE_SNIPPET = `// The Playground data flow:
//
// 1. User changes slider/picker/toggle
//       \u2193
// 2. Flat override map updated
//    { "bar.primary": "#3a9a6e", "motion.duration": 1.2 }
//       \u2193
// 3. unflattenOverrides() splits into nested objects
//    styleOverrides = { bar: { primary: "#3a9a6e" } }
//    motionParams   = { duration: 1.2 }
//       \u2193
// 4. schema.buildVariants(motionParams) \u2192 Framer Variants
//       \u2193
// 5. Chart receives:
//    <BarChart
//      styleOverrides={styleResult}
//      motionOverrides={motionResult}
//    />
//       \u2193
// 6. deepMerge(defaultStyles, styleOverrides) \u2192 final styles`;
