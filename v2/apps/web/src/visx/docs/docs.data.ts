/* ─────────────────────────── Data ─────────────────────────── */

export const LAYERS = [
  {
    id: 'component',
    name: 'Component',
    ext: '.tsx',
    count: 165,
    color: '#4a93b6',
    desc: 'The rendering layer — visx primitives, SVG layout, tooltip handling, and Framer Motion animation wiring.',
    exports: ['BarChart()', 'LineChart()', '...165 named exports'],
    connections: ['Motion variants', 'Styles object', 'Data accessors', 'Annotation layer', 'Theme context'],
    code: `export function BarChart({ width, height, animate, styleOverrides,
  motionOverrides, externalData, annotations }: ChartProps) {
  const { barData, xDomain, yDomain } = resolveData(externalData);
  const mergedStyles = styleOverrides
    ? deepMerge(barStyles, styleOverrides)
    : barStyles;

  const xScale = scaleBand({ domain: xDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0] });

  return (
    <svg width={width} height={height}>
      <Group left={margin.left} top={margin.top}>
        {barData.map((d, i) => (
          <motion.rect
            key={i} variants={barVariants}
            initial="hidden" whileInView="visible" custom={i}
            x={xScale(d.name)} width={barWidth}
            height={innerHeight - yScale(d.value)}
          />
        ))}
      </Group>
    </svg>
  );
}`,
  },
  {
    id: 'motion',
    name: 'Motion',
    ext: '.motion.ts',
    count: 165,
    color: '#76c0c1',
    desc: 'Framer Motion variant factories. Each exports a create function for dynamic params and static defaults for zero-config usage.',
    exports: ['createBarChartMotion(params)', 'barVariants (static default)'],
    connections: ['Framer Motion Variants API', 'Playground schema buildVariants()', 'motionOverrides prop'],
    code: `import type { Variants } from 'framer-motion';
import type { MotionParams } from '../../../lib/motionFactories';

export function createBarChartMotion(params?: MotionParams) {
  const duration = params?.duration ?? 0.5;
  const stagger = params?.stagger ?? 0.06;

  const barVariants: Variants = {
    hidden: { scaleY: 0, transformOrigin: 'bottom' },
    visible: (i: number) => ({
      scaleY: 1,
      transition: { delay: i * stagger, duration },
    }),
  };
  return { barVariants };
}

const __defaults = createBarChartMotion();
export const barVariants = __defaults.barVariants;`,
  },
  {
    id: 'styles',
    name: 'Styles',
    ext: '.styles.ts',
    count: 165,
    color: '#d4a340',
    desc: 'Static style objects that spread chartTheme defaults and add chart-specific visual tokens (colors, margins, radii).',
    exports: ['barStyles { margin, axis, grid, bar }'],
    connections: ['Design tokens (tokens.ts)', 'Chart theme (chartTheme.ts)', 'styleOverrides via deepMerge'],
    code: `import { tokens } from '../../../theme/tokens';
import { chartTheme } from '../../../theme/chartTheme';

export const barStyles = {
  ...chartTheme,     // margin, axis, grid defaults
  bar: {
    primary: tokens.colors.series.blue,    // #014d64
    secondary: tokens.colors.series.teal,  // #01a2d9
    gap: 4,
    borderRadius: 0,
  },
} as const;`,
  },
  {
    id: 'data',
    name: 'Data',
    ext: '.data.ts',
    count: 165,
    color: '#3a9a6e',
    desc: 'Data layer with typed default data from datasets.json, accessor functions, and ExportRow round-trip serialization.',
    exports: ['barData', 'getName()', 'getValue()', 'toExportRows()', 'fromExportRows()', 'resolveData()'],
    connections: ['datasets.json (shared)', 'ExportRow type', 'rowMapping utilities', 'externalData prop'],
    code: `import datasets from '../../core/data/datasets.json';
import type { ExportRow } from '@core/types/chart';

export interface BarDatum { name: string; value: number; budget: number }

const raw = datasets.categorical.departments;
export const barData: BarDatum[] = raw.map(d => ({
  name: d.name, value: d.value, budget: d.budget,
}));

export const getName = (d: BarDatum) => d.name;
export const getValue = (d: BarDatum) => d.value;

export function toExportRows(): ExportRow[] {
  return raw.map(d => ({ Department: d.name, Value: d.value }));
}

export function fromExportRows(rows: ExportRow[]): BarDatum[] {
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  return rows.map(row => ({
    name: String(row[strCol] ?? ''),
    value: Number(row[numCols[0]] ?? 0),
    budget: Number(row[numCols[1]] ?? 0),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : barData;
  return { barData: data, xDomain: data.map(getName),
    yDomain: padDomainFromZero(Math.max(...data.map(getValue))) };
}`,
  },
  {
    id: 'meta',
    name: 'Meta',
    ext: '.meta.ts',
    count: 165,
    color: '#b85e80',
    desc: 'Registry metadata — title, ID, component name, order, recommendation hints, and Tambo AI description.',
    exports: ['meta: ChartMeta'],
    connections: ['chartRegistry.ts (glob import)', 'Chat recommendation engine', 'Tambo AI registry'],
    code: `import type { ChartMeta } from '@core/types/chartMeta';
import { toExportRows } from './BarChart.data';

export const meta: ChartMeta = {
  id: 'bar',
  title: 'Department Performance',
  subtitle: 'Grouped bar chart with staggered scale-up animation',
  componentName: 'BarChart',
  getData: toExportRows,
  order: 5,
  tamboDescription: 'Vertical bar chart for categorical data...',
  recommendation: {
    intents: ['compare', 'ranking'],
    shapes: ['categorical', 'ranking'],
    minItems: 2,
    maxItems: 15,
    complexity: 1,
    renderAs: 'bar',
  },
};`,
  },
  {
    id: 'schema',
    name: 'Schema',
    ext: '.schema.ts',
    count: 165,
    color: '#7e6bae',
    desc: 'Playground control definitions — style controls (sliders, color pickers) and motion controls with buildVariants().',
    exports: ['barSchema: ChartSchema'],
    connections: ['PlaygroundSidebar controls', 'unflattenOverrides()', 'buildVariants() → motionOverrides'],
    code: `import type { ChartSchema } from '../../../types/playground';

export const barSchema: ChartSchema = {
  chartType: 'bar',
  styleControls: [
    { key: 'bar.primary', label: 'Bar color',
      category: 'Colors', type: 'color' },
    { key: 'bar.borderRadius', label: 'Corner radius',
      category: 'Layout', type: 'number', min: 0, max: 16 },
    { key: 'margin.top', label: 'Top margin',
      category: 'Layout', type: 'number', min: 0, max: 80 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration',
      category: 'Animation', type: 'number', min: 0.1, max: 3 },
    { key: 'motion.stagger', label: 'Stagger delay',
      category: 'Animation', type: 'number', min: 0, max: 0.3 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.06;
    return {
      barVariants: {
        hidden: { scaleY: 0, transformOrigin: 'bottom' },
        visible: (i: number) => ({
          scaleY: 1,
          transition: { delay: i * stagger, duration },
        }),
      },
    };
  },
};`,
  },
];

export const PIPELINE_NODES = [
  {
    id: 'input',
    label: 'User Input',
    icon: '\u270F',
    desc: 'User interacts with slider, color picker, toggle, or dropdown controls in the Playground sidebar.',
    detail: 'Each control maps to a flat key path (e.g. "bar.primary", "motion.duration"). On change, the control dispatches an update to the flat override map.',
    example: '{ "bar.primary": "#014d64", "margin.top": 40 }',
  },
  {
    id: 'schema',
    label: 'Schema',
    icon: '\u2699',
    desc: 'ChartSchema defines which controls exist, their types, ranges, and the buildVariants() factory.',
    detail: 'styleControls[] drives sliders and color pickers for visual properties. motionControls[] drives animation parameters. buildVariants() converts motion params into Framer Motion Variants.',
    example: `styleControls: [
  { key: 'bar.primary', type: 'color' },
  { key: 'margin.top', type: 'number', min: 0, max: 80 }
]`,
  },
  {
    id: 'flatmap',
    label: 'Override Map',
    icon: '\u{1F5C2}',
    desc: 'A flat Record<string, unknown> accumulating all user changes as dot-path keys.',
    detail: 'Style keys and motion keys are stored in a single flat map. The playground reducer merges new values on each control change. The map is the source of truth for all playground state.',
    example: `{
  "bar.primary": "#3a9a6e",
  "bar.borderRadius": 8,
  "margin.top": 30,
  "motion.duration": 1.2,
  "motion.stagger": 0.08
}`,
  },
  {
    id: 'unflatten',
    label: 'unflatten + buildVariants',
    icon: '\u{1F504}',
    desc: 'Converts flat map into nested objects. Motion keys are extracted and passed through buildVariants().',
    detail: 'unflattenOverrides() splits "bar.primary" into { bar: { primary: ... } }. Motion keys (motion.*) are extracted, stripped of the "motion." prefix, and passed to schema.buildVariants() to produce Framer Motion Variants.',
    example: `// Style result:
{ bar: { primary: "#3a9a6e", borderRadius: 8 }, margin: { top: 30 } }

// Motion result (from buildVariants):
{ barVariants: { hidden: {...}, visible: (i) => {...} } }`,
  },
  {
    id: 'merge',
    label: 'deepMerge',
    icon: '\u{1F4CB}',
    desc: 'The chart component merges style overrides with its default styles using deepMerge().',
    detail: 'Inside the chart: mergedStyles = deepMerge(barStyles, styleOverrides). This preserves all defaults while applying only the user-changed values. Motion overrides replace the static default variants.',
    example: `// In BarChart.tsx:
const mergedStyles = styleOverrides
  ? deepMerge(barStyles, styleOverrides)
  : barStyles;

const barVariants = motionResult?.barVariants
  ?? barVariants_default;`,
  },
  {
    id: 'chart',
    label: 'Chart Component',
    icon: '\u{1F4CA}',
    desc: 'Receives final styleOverrides, motionOverrides, and externalData props. Renders with visx + Framer Motion.',
    detail: 'The component uses merged styles for visual properties (colors, margins, radii) and resolved variants for animations. External data flows through resolveData() which calls fromExportRows() to adapt any ExportRow[] input into the chart-specific datum type.',
    example: `<BarChart
  width={600} height={400}
  styleOverrides={styleResult}
  motionOverrides={motionResult}
  externalData={importedData}
/>`,
  },
];

export const SERVICES = [
  {
    id: 'registry',
    icon: '\u{1F4DA}',
    title: 'Chart Registry',
    file: 'src/lib/chartRegistry.ts',
    desc: 'Auto-discovers all 165 charts via import.meta.glob on *.meta.ts files, matches with .tsx components, and provides sorted lookup.',
    exports: ['getAllCharts(): ResolvedChart[]', 'getChartById(id): ResolvedChart', 'getAllChartIds(): string[]', 'getRecommendableCharts()'],
  },
  {
    id: 'motion-factories',
    icon: '\u{1F3AC}',
    title: 'Motion Factories',
    file: 'src/lib/motionFactories.ts',
    desc: '8 animation factory functions for Framer Motion variants. Each chart .motion.ts calls one factory with custom params. See Section 4 for details.',
    exports: ['createStaggerScale()', 'createClipReveal()', 'createPathDraw()', 'createDotScatter()', 'createCellFade()', 'createCompoundScale()', 'createCenterText()', 'createBandFade()'],
  },
  {
    id: 'theme',
    icon: '\u{1F3A8}',
    title: 'Theme System',
    file: 'src/theme/',
    desc: '8 theme presets built on Economist base. Each provides design tokens + chart theme merged via deepMerge. Includes color scales, tooltip styles, and type definitions.',
    exports: ['useTheme(): ThemeContextValue', 'ThemeProvider', 'THEME_NAMES[]', 'tokens (design tokens)', 'chartTheme (shared defaults)', 'categoricalColors / sequentialColors', 'getTooltipStyles()', 'ThemeTokens / ChartThemeConfig / ThemeName types'],
  },
  {
    id: 'export',
    icon: '\u{1F4E4}',
    title: 'Export Services',
    file: 'src/lib/export*.ts',
    desc: 'Five export pipelines: PNG (canvas rasterization with optional header), SVG (computed style inlining), CSV (comma escaping), JSON, and XLS (xlsx library).',
    exports: ['exportPng(svg, filename, scale?, format?, header?)', 'exportSvg(svg, filename, header?)', 'exportCsv(data, filename)', 'exportJson(data, filename)', 'exportXls(data, filename)'],
  },
  {
    id: 'import',
    icon: '\u{1F4E5}',
    title: 'Import Services',
    file: 'src/lib/import*.ts',
    desc: 'File-based data import. Parses uploaded XLS/XLSX and JSON files into ExportRow[] arrays for injection into any chart via externalData.',
    exports: ['importXls(file): Promise<ExportRow[]>', 'importJson(file): Promise<ExportRow[]>'],
  },
  {
    id: 'data-mapping',
    icon: '\u{1F504}',
    title: 'Data Mapping',
    file: 'src/utils/rowMapping.ts',
    desc: 'Heuristic column detection for external data. Identifies string, numeric, and date columns via alias maps, substring matching, and positional fallback.',
    exports: ['findStringColumn(rows)', 'findNumericColumn(rows)', 'findColumn(rows, aliases)', 'numericColumns(rows)', 'stringColumns(rows)', 'isDateColumn(rows, col)', 'computeNumericDomain(rows, col)', 'computeCategoricalDomain(rows, col)'],
  },
  {
    id: 'domain-pad',
    icon: '\u{1F4CF}',
    title: 'Domain Utilities',
    file: 'src/utils/domainPad.ts',
    desc: 'Domain padding helpers used by every chart data layer. Prevents bars/lines from touching axis edges.',
    exports: ['padDomain(min, max, pct?)', 'padDomainFromZero(max, pct?)'],
  },
  {
    id: 'embed',
    icon: '\u{1F517}',
    title: 'Embed Service',
    file: 'src/lib/embedCode.ts',
    desc: 'Generates iframe embed code with configurable dimensions, theme, and optional inline data or external data URL.',
    exports: ['generateEmbedCode(chartType, baseUrl, width?, height?, dataUrl?, inlineDataJson?)'],
  },
  {
    id: 'playground-utils',
    icon: '\u{1F9E9}',
    title: 'Playground Utilities',
    file: 'src/playground/utils/deepMerge.ts',
    desc: 'Core transformation pipeline: deep object merging, dot-path unflattening, and nested value extraction for the schema-to-chart data flow.',
    exports: ['deepMerge<T>(target, source)', 'unflattenOverrides(flat): nested', 'getNestedValue(obj, path)'],
  },
  {
    id: 'chat',
    icon: '\u{1F4AC}',
    title: 'Chat Recommendation Engine',
    file: 'src/chat/',
    desc: 'Natural language → chart pipeline. Parses user input to detect data shapes, infers intent, scores all 165 charts, and returns a ranked recommendation.',
    exports: ['parseInput(input): ParsedInput', 'inferIntent(parsed): Intent[]', 'scoreCharts(parsed): ScoredChart[]', 'recommendChart(parsed): Recommendation'],
  },
  {
    id: 'annotations',
    icon: '\u{1F4CC}',
    title: 'Annotation System',
    file: 'src/core/components/card/',
    desc: 'SVG annotation overlays with 5 types (point, line, range, callout, shape), coordinate resolvers, animated renderers, and Excalidraw-based free-draw annotate page.',
    exports: ['AnnotationLayer', 'AnnotationRenderer', 'AnnotationEditor', 'AnnotationToolbar', 'AnnotationContext + useAnnotationCreation()', 'annotationPositioning resolvers', 'annotationUtils (ID gen, visibility)', 'defaultAnnotations (preset templates)'],
  },
  {
    id: 'excalidraw',
    icon: '\u{270D}',
    title: 'Excalidraw Integration',
    file: 'src/lib/captureSvgForAnnotation.ts + excalidrawPersistence.ts',
    desc: 'Chart-to-Excalidraw bridge. Captures chart SVG as image for the /annotate page, and persists/restores Excalidraw scenes per chart.',
    exports: ['captureSvgForAnnotation(svg, chartId)', 'getCapturedChart(chartId)', 'saveScene(chartId, scene)', 'loadScene(chartId)', 'clearScene(chartId)'],
  },
];

export const CHART_FILE_MAP: Record<string, { ext: string; layer: string; layerColor: string }> = {
  '.tsx': { ext: '.tsx', layer: 'Component', layerColor: '#4a93b6' },
  '.motion.ts': { ext: '.motion.ts', layer: 'Motion', layerColor: '#76c0c1' },
  '.styles.ts': { ext: '.styles.ts', layer: 'Styles', layerColor: '#d4a340' },
  '.data.ts': { ext: '.data.ts', layer: 'Data', layerColor: '#3a9a6e' },
  '.meta.ts': { ext: '.meta.ts', layer: 'Meta', layerColor: '#b85e80' },
};

export const DATA_PATTERNS = [
  {
    id: 'datasets-json',
    label: 'datasets.json — Central Data Store',
    color: '#014d64',
    desc: 'All 165 charts source default data from a single shared JSON file organized by category (categorical, time-series, hierarchical, flow, matrix, geographic, etc.).',
    code: `// src/core/data/datasets.json (excerpt)
{
  "categorical": {
    "departments": [
      { "name": "Engineering", "value": 12500, "budget": 15000 },
      { "name": "Marketing",   "value": 8200,  "budget": 9000 },
      ...
    ]
  },
  "timeSeries": {
    "monthly": [
      { "date": "2024-01", "revenue": 42000, "cost": 28000 },
      ...
    ]
  },
  "hierarchical": { ... },
  "flow": { ... },
  "matrix": { ... }
}`,
  },
  {
    id: 'data-layer',
    label: '.data.ts — Chart Data Layer',
    color: '#3a9a6e',
    desc: 'Each chart defines a typed datum interface, default data from datasets.json, accessor functions, and ExportRow round-trip serialization (toExportRows / fromExportRows / resolveData).',
    code: `// Every chart .data.ts follows this pattern:
interface BarDatum { name: string; value: number; budget: number }

// 1. Default data from shared store
const raw = datasets.categorical.departments;
export const barData: BarDatum[] = raw.map(d => ({ ... }));

// 2. Accessor functions
export const getName = (d: BarDatum) => d.name;
export const getValue = (d: BarDatum) => d.value;

// 3. Serialization (for export/import round-trip)
export function toExportRows(): ExportRow[] { ... }
export function fromExportRows(rows: ExportRow[]): BarDatum[] { ... }

// 4. Universal entry point for external data
export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : barData;
  return { barData: data, xDomain: ..., yDomain: ... };
}`,
  },
  {
    id: 'row-mapping',
    label: 'rowMapping.ts — Heuristic Column Detection',
    color: '#d4a340',
    desc: 'When external data arrives (CSV upload, chat paste, API response), the column names may not match what the chart expects. rowMapping uses alias maps, substring matching, and positional fallback to find the right columns.',
    code: `// src/utils/rowMapping.ts
findStringColumn(rows)    // first column with string values
findNumericColumn(rows)   // first column with number values
numericColumns(rows)      // all numeric column names
stringColumns(rows)       // all string column names
isDateColumn(rows, col)   // detect date-like strings

findColumn(rows, ['revenue', 'sales', 'amount', 'value'])
// → tries exact match, then substring, then positional fallback

computeNumericDomain(rows, 'value')      // [min, max]
computeNumericDomainFromZero(rows, col)  // [0, max]
computeCategoricalDomain(rows, col)      // unique string[]`,
  },
  {
    id: 'external-data',
    label: 'externalData Prop — Universal Data Connector',
    color: '#01a2d9',
    desc: 'The standard prop for injecting user data into any chart. Accepts ExportRow[] (array of flat objects). Each chart\'s resolveData() handles the conversion to its specific datum type.',
    code: `// The data flow for external data:
//
// User uploads CSV / pastes in chat / edits in Playground
//     \u2193
// Parsed to ExportRow[]  (array of flat objects)
//     \u2193
// Passed as <BarChart externalData={rows} />
//     \u2193
// resolveData(externalData) \u2192 calls fromExportRows()
//     \u2193
// fromExportRows() uses rowMapping to find columns
//     \u2193
// Returns typed BarDatum[] + computed domains
//
// type ExportRow = Record<string, string | number | boolean | null>;`,
  },
  {
    id: 'data-categories',
    label: '9 Data Shape Categories',
    color: '#7e6bae',
    desc: 'Not all charts use simple {label, value} data. The codebase handles 9 distinct data shapes, each with its own ExportRow mapping strategy.',
    code: `// Data shapes across 165 charts:
//
// 1. Categorical    {name, value}           \u2014 Bar, Donut, Pie
// 2. Time Series    {date, value, ...}      \u2014 Line, Area, Candlestick
// 3. Multi-Series   {cat, seriesA, seriesB} \u2014 Stacked, Grouped
// 4. Hierarchical   {name, parent, value}   \u2014 Treemap, Sunburst, Pack
// 5. Flow/Network   {source, target, value} \u2014 Sankey, Chord, Alluvial
// 6. Matrix         {row, col, value}       \u2014 Heatmap, Correlation
// 7. Statistical    {group, values[]}       \u2014 BoxPlot, Violin, Ridgeline
// 8. Geographic     {lat, lon, value}       \u2014 Cartogram, ProportionalMap
// 9. Text/Strategy  {label, x, y, size}     \u2014 SWOT, BCG, Porter's Five`,
  },
];

export const THEME_LAYERS = [
  {
    id: 'tokens',
    label: 'Design Tokens',
    file: 'src/theme/tokens.ts',
    color: '#e3120b',
    desc: 'The foundation — colors (12 series + gradients), typography, spacing, borders, shadows. Economist-inspired defaults.',
    code: `export const tokens = {
  colors: {
    bg: '#f2f2f2',        surface: '#ffffff',
    accent: '#e3120b',     // Economist signature red
    textPrimary: '#1a1a1a',
    series: {
      blue: '#014d64',     teal: '#01a2d9',
      cyan: '#6794a7',     green: '#76c0c1',
      red: '#c15a50',      emerald: '#3a9a6e',
      amber: '#d4a340',    violet: '#7e6bae',
      orange: '#cc7a3c',   pink: '#b85e80',
      rose: '#ad8c97',     sky: '#4a93b6',
    },
  },
  typography: { ... },
  spacing: { ... },
};`,
  },
  {
    id: 'chart-theme',
    label: 'Chart Theme',
    file: 'src/theme/chartTheme.ts',
    color: '#014d64',
    desc: 'Shared defaults for margins, axis styling, grid lines, and labels that every chart spreads via ...chartTheme in its styles file.',
    code: `export const chartTheme = {
  margin: { top: 20, right: 20, bottom: 40, left: 50 },
  axis: {
    stroke: '#e0e0e0',     tickStroke: '#e0e0e0',
    tickLength: 4,
    tickLabelColor: '#4a4a4a',
    tickLabelFontSize: 11,
    tickLabelFontFamily: "'Inter', sans-serif",
    baselineStroke: '#1a1a1a',
    baselineWidth: 1.5,
  },
  grid: {
    stroke: '#e9e9e9',
    strokeOpacity: 1,
    strokeDasharray: '2,3',
  },
};`,
  },
  {
    id: 'color-scales',
    label: 'Color Scales',
    file: 'src/theme/colorScales.ts',
    color: '#01a2d9',
    desc: 'Categorical (12 colors), sequential (single-hue ramps), and gradient definitions for heatmaps, choropleths, and radial charts.',
    code: `export const categoricalColors = [
  '#014d64', '#01a2d9', '#6794a7', '#76c0c1',
  '#c15a50', '#3a9a6e', '#d4a340', '#7e6bae', ...
];

export const sequentialColors = {
  blue:  ['#e8f4f8', '#014d64'],
  green: ['#e8f5ed', '#1a6b3c'],
  red:   ['#fce8e6', '#9b2c2c'],
  ...
};`,
  },
  {
    id: 'theme-variants',
    label: 'Theme Variants (8 presets)',
    file: 'src/theme/themes/*.ts',
    color: '#7e6bae',
    desc: 'Each variant exports partial token + chartTheme overrides, merged via deepMerge over Economist base. Just override what differs.',
    code: `// src/theme/themes/midnight.ts
export const midnightTokens = {
  colors: {
    bg: '#0f1117',
    surface: '#1a1d27',
    textPrimary: '#e8e8ec',
    series: { blue: '#4a93b6', teal: '#5dc0d1', ... },
  },
};
export const midnightChartTheme = {
  axis: { tickLabelColor: '#a0a3b1', baselineStroke: '#e8e8ec' },
  grid: { stroke: '#2a2d3a' },
};

// Themes: Economist (base), Midnight, Corporate, Warm,
//         Pastel, Vibrant, Ocean, Monochrome`,
  },
  {
    id: 'theme-context',
    label: 'ThemeContext + useTheme()',
    file: 'src/theme/ThemeContext.tsx',
    color: '#3a9a6e',
    desc: 'React context that builds the active theme by deep-merging variant overrides onto Economist defaults. Persists choice to localStorage and syncs CSS data-theme attribute.',
    code: `// Usage in any component:
const { tokens, chartTheme, seriesPalette, setTheme } = useTheme();

// Inside ThemeProvider — the merge pipeline:
function buildTheme(name: ThemeName) {
  const overrides = THEME_OVERRIDES[name];
  if (overrides) {
    const tokens = deepMerge(economistTokens, overrides.tokens);
    const chartTheme = deepMerge(economistChartTheme, overrides.chartTheme);
    return { tokens, chartTheme, seriesPalette: Object.values(tokens.colors.series) };
  }
  return { tokens: economistTokens, chartTheme: economistChartTheme, ... };
}`,
  },
  {
    id: 'theme-to-chart',
    label: 'Theme \u2192 Chart Integration',
    file: 'Each .styles.ts file',
    color: '#d4a340',
    desc: 'Each chart\'s styles file imports tokens and chartTheme, spreads the shared defaults, then adds chart-specific properties. The Playground deepMerges user overrides on top.',
    code: `// 3-layer merge pipeline:
//
// Layer 1: Design Tokens (tokens.ts)
//    \u2192 series colors, spacing, typography
//
// Layer 2: Chart Theme (chartTheme.ts)
//    \u2192 margins, axis styles, grid defaults
//
// Layer 3: Chart Styles (.styles.ts)
//    \u2192 spreads chartTheme + adds chart-specific keys
//
// Layer 4: Runtime Override (styleOverrides prop)
//    \u2192 deepMerge(chartStyles, userOverrides)
//
// Result: every pixel is theme-aware and playground-editable`,
  },
];

export const FACTORIES = [
  {
    id: 'stagger-scale',
    name: 'createStaggerScale',
    color: '#4a93b6',
    chartCount: '65+',
    desc: 'Scales elements from 0 to 1 with per-item stagger delay. The workhorse animation for bar-type charts.',
    usedBy: 'BarChart, StackedBarChart, GroupedBarChart, HorizontalBarChart, WaterfallChart, Histogram, Treemap, BoxPlot, Bullet, Funnel, Pyramid, Gantt, Marimekko, etc.',
    params: ['prop: "scaleY" | "scaleX" | "scale"', 'origin: string (transform origin)', 'fromValue: number (initial scale, default 0)', 'duration, stagger, ease, delay'],
    code: `createStaggerScale({
  prop: 'scaleY',      // which axis to scale
  origin: 'bottom',    // transform origin
  duration: 0.5,       // per-bar duration
  stagger: 0.06,       // delay between bars
})
// Returns Variants with hidden \u2192 visible (i) custom index`,
  },
  {
    id: 'clip-reveal',
    name: 'createClipReveal',
    color: '#76c0c1',
    chartCount: '12+',
    desc: 'Reveals content by expanding a clip-rect from 0 width/height to 100%. Used for area and stream charts.',
    usedBy: 'AreaChart, StackedAreaChart, StreamGraph, BrushChart, FanChart',
    params: ['direction: "horizontal" | "vertical"', 'duration (default 1.8)', 'ease, delay'],
    code: `createClipReveal({ direction: 'horizontal', duration: 1.8 })
// Returns { clipVariants, clipTransition }
// clipVariants: hidden { width: 0 } \u2192 visible { width: '100%' }`,
  },
  {
    id: 'path-draw',
    name: 'createPathDraw',
    color: '#3a9a6e',
    chartCount: '15+',
    desc: 'Draws SVG paths by animating pathLength from 0 to 1 with per-series stagger. The line chart signature animation.',
    usedBy: 'LineChart, SlopeChart, BumpChart, RadarChart, ConnectedScatterPlot, RadialLineChart, StepLineChart, ParallelCoordinates',
    params: ['seriesStagger: number (delay between lines, default 0.15)', 'duration (default 2)', 'ease, delay'],
    code: `createPathDraw({ duration: 2, seriesStagger: 0.15 })
// Returns { pathVariants, pathTransition(seriesIndex) }
// pathVariants: hidden { pathLength: 0 } \u2192 visible { pathLength: 1 }`,
  },
  {
    id: 'dot-scatter',
    name: 'createDotScatter',
    color: '#d4a340',
    chartCount: '10+',
    desc: 'Pops dots in with overshoot easing and optional jitter. Used for scatter and dot-based charts.',
    usedBy: 'ScatterPlot, BubbleChart, BeeswarmPlot, DotPlot, StripPlot, ConnectedScatterPlot dots',
    params: ['jitter: boolean', 'jitterFrequency: number', 'jitterAmplitude: number', 'duration (default 0.45), stagger (default 0.04)'],
    code: `createDotScatter({
  duration: 0.45,
  stagger: 0.04,
  ease: [0.34, 1.56, 0.64, 1],  // overshoot
  jitter: true,                   // randomize delays
})
// Returns Variants: hidden { scale: 0 } \u2192 visible(i) { scale: 1 }`,
  },
  {
    id: 'cell-fade',
    name: 'createCellFade',
    color: '#b85e80',
    chartCount: '8+',
    desc: 'Fades grid cells in with ultra-fast stagger for dense matrix visualizations.',
    usedBy: 'Heatmap, CalendarHeatmap, CorrelationMatrix, ConfusionMatrix, WaffleChart, DotMatrixChart',
    params: ['duration (default 0.4)', 'stagger (default 0.02)', 'ease, delay'],
    code: `createCellFade({ stagger: 0.02, duration: 0.4 })
// Returns Variants: hidden { opacity: 0 } \u2192 visible(i) { opacity: 1 }
// Very fast stagger keeps 100+ cells from feeling sluggish`,
  },
  {
    id: 'compound-scale',
    name: 'createCompoundScale',
    color: '#7e6bae',
    chartCount: '12+',
    desc: 'Combines opacity + scale for radial and circular chart segments. Entrance with slight zoom-in.',
    usedBy: 'DonutChart, PieChart, SunburstChart, PackChart, SemiCircleChart, PolarAreaChart, GaugeChart, NestedDonutChart',
    params: ['fromScale: number (default 0.8)', 'duration (default 0.5)', 'stagger (default 0.08)', 'ease, delay'],
    code: `createCompoundScale({ fromScale: 0.8, stagger: 0.08 })
// Returns Variants: hidden { opacity: 0, scale: 0.8 }
//                 \u2192 visible(i) { opacity: 1, scale: 1 }`,
  },
  {
    id: 'center-text',
    name: 'createCenterText',
    color: '#cc7a3c',
    chartCount: '5+',
    desc: 'Delayed entrance for center labels (donut totals, gauge values). Waits for surrounding animation to finish.',
    usedBy: 'DonutChart center, GaugeChart value, ProgressChart label',
    params: ['fromScale: number (default 0.6)', 'delay (default 0.4)', 'duration (default 0.5)'],
    code: `createCenterText({ delay: 0.4, fromScale: 0.6 })
// Returns Variants: hidden { opacity: 0, scale: 0.6 }
//                 \u2192 visible { opacity: 1, scale: 1 }
// Note: NOT index-based \u2014 single element animation`,
  },
  {
    id: 'band-fade',
    name: 'createBandFade',
    color: '#c15a50',
    chartCount: '4+',
    desc: 'Staggers opacity for layered confidence/fan bands. Higher delay lets base chart animate first.',
    usedBy: 'FanChart bands, ErrorBarChart whiskers, BrushChart selection',
    params: ['delay (default 1.2)', 'stagger (default 0.15)', 'duration (default 0.6)'],
    code: `createBandFade({ delay: 1.2, stagger: 0.15 })
// Returns Variants: hidden { opacity: 0 } \u2192 visible(i) { opacity: 1 }
// High base delay means bands appear after the main line draws`,
  },
];
