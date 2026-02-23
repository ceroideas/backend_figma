/* ─────────────────────────── Wiring Diagram Data ─────────────────────────── */
/* Nodes, edges, and detail text for the chart component wiring diagram */

export interface WiringNode {
  id: string;
  label: string;
  sublabel: string;
  color: string;
  category: 'chart-file' | 'shared-system' | 'output';
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WiringEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface WiringNodeDetail {
  id: string;
  title: string;
  description: string;
  exports: string[];
  pattern: string;
  code: string;
}

/* ═══════════════════ Diagram Layout ═══════════════════ */

// Canvas: 960 x 440
export const CANVAS = { width: 960, height: 440 };

export const NODES: WiringNode[] = [
  // Shared systems (left column)
  { id: 'tokens',     label: 'tokens.ts',          sublabel: 'design tokens',    color: '#014d64', category: 'shared-system', x: 20,  y: 20,  width: 130, height: 56 },
  { id: 'factories',  label: 'motionFactories',     sublabel: 'animation lib',    color: '#01a2d9', category: 'shared-system', x: 20,  y: 140, width: 130, height: 56 },
  { id: 'datasets',   label: 'datasets.json',       sublabel: 'default data',     color: '#3a9a6e', category: 'shared-system', x: 20,  y: 260, width: 130, height: 56 },
  { id: 'registry',   label: 'chartRegistry',        sublabel: 'glob import',      color: '#7e6bae', category: 'shared-system', x: 20,  y: 360, width: 130, height: 56 },

  // Chart files (center)
  { id: 'styles',     label: '.styles.ts',           sublabel: 'colors, margins',  color: '#d4a340', category: 'chart-file',    x: 240, y: 20,  width: 140, height: 56 },
  { id: 'motion',     label: '.motion.ts',           sublabel: 'FM variants',      color: '#01a2d9', category: 'chart-file',    x: 240, y: 120, width: 140, height: 56 },
  { id: 'data',       label: '.data.ts',             sublabel: 'resolveData()',    color: '#3a9a6e', category: 'chart-file',    x: 240, y: 220, width: 140, height: 56 },
  { id: 'meta',       label: '.meta.ts',             sublabel: 'id, title, tags',  color: '#7e6bae', category: 'chart-file',    x: 240, y: 320, width: 140, height: 56 },

  // Main component (center-right)
  { id: 'component',  label: '.tsx',                 sublabel: 'React + visx',     color: '#e3120b', category: 'chart-file',    x: 500, y: 100, width: 140, height: 140 },

  // Optional file
  { id: 'schema',     label: '.schema.ts',           sublabel: 'playground ctrl',  color: '#cc7a3c', category: 'chart-file',    x: 240, y: 390, width: 140, height: 46 },

  // Outputs (right)
  { id: 'svg-out',    label: '<svg>',                sublabel: 'rendered chart',   color: '#e3120b', category: 'output',         x: 740, y: 100, width: 120, height: 56 },
  { id: 'playground', label: 'Playground',           sublabel: 'live controls',    color: '#cc7a3c', category: 'output',         x: 740, y: 300, width: 120, height: 56 },
];

export const EDGES: WiringEdge[] = [
  // Shared → chart files
  { from: 'tokens',    to: 'styles',    label: 'theme values' },
  { from: 'factories', to: 'motion',    label: 'create*()' },
  { from: 'datasets',  to: 'data',      label: 'static data' },

  // Chart files → component
  { from: 'styles',    to: 'component' },
  { from: 'motion',    to: 'component' },
  { from: 'data',      to: 'component' },

  // Component → output
  { from: 'component', to: 'svg-out',   label: 'render' },

  // Meta → registry
  { from: 'meta',      to: 'registry',  label: 'auto-import', dashed: true },

  // Schema → playground
  { from: 'schema',    to: 'playground', dashed: true },
];

/* ═══════════════════ Node Detail Cards ═══════════════════ */

export const NODE_DETAILS: WiringNodeDetail[] = [
  {
    id: 'tokens',
    title: 'Design Tokens (tokens.ts)',
    description: 'Central design system: colors, spacing, radii, fonts, shadows. All chart styles flow from these tokens. The ThemeContext deep-merges variant overrides onto these base values.',
    exports: ['tokens', 'seriesPalette', 'withAlpha()'],
    pattern: 'Single source of truth for all visual constants.',
    code: `import { tokens, seriesPalette } from '../../theme/tokens';

// Use in .styles.ts:
const styles = {
  bar: { primary: seriesPalette[0] },
  axis: { tickLabelColor: tokens.colors.textMuted },
};`,
  },
  {
    id: 'factories',
    title: 'Motion Factories (motionFactories.ts)',
    description: '8 animation factory functions that produce Framer Motion Variants. Each factory accepts MotionParams for runtime customization. Charts never create raw Variants directly.',
    exports: [
      'createStaggerScale()', 'createClipReveal()', 'createPathDraw()',
      'createDotScatter()', 'createCellFade()', 'createCompoundScale()',
      'createCenterText()', 'createBandFade()',
    ],
    pattern: 'Factory pattern: function creates Variants from params.',
    code: `import { createStaggerScale } from '../../../lib/motionFactories';

export function createBarChartMotion(params?: MotionParams) {
  return { barVariants: createStaggerScale({ ...params }) };
}
const __defaults = createBarChartMotion();
export const barVariants = __defaults.barVariants;`,
  },
  {
    id: 'datasets',
    title: 'Default Data (datasets.json / inline)',
    description: 'Static demo data for zero-config rendering. Each chart ships with curated example data that showcases its features. External data replaces this via the resolveData() pipeline.',
    exports: ['Static arrays', 'Domain values'],
    pattern: 'Inline const arrays or JSON import, overridden by externalData prop.',
    code: `// Static data in .data.ts:
export const barData = [
  { name: 'Engineering', value: 12500 },
  { name: 'Marketing',   value: 8200 },
];`,
  },
  {
    id: 'registry',
    title: 'Chart Registry (chartRegistry.ts)',
    description: 'Auto-imports all .meta.ts files via Vite glob to build the master chart list. Powers the showcase grid, explorer, audit page, and Tambo registration. Adding a .meta.ts file auto-registers the chart.',
    exports: ['chartRegistry[]', 'getChartMeta(id)'],
    pattern: 'Glob import: import.meta.glob("./charts/*/*.meta.ts") auto-discovers charts.',
    code: `// .meta.ts auto-registration:
export const barChartMeta = {
  id: 'bar',
  title: 'Bar Chart',
  category: 'comparison',
  tags: ['categorical', 'vertical'],
  component: () => import('./BarChart'),
};`,
  },
  {
    id: 'styles',
    title: 'Chart Styles (.styles.ts)',
    description: 'Merges design tokens with chartTheme defaults, then applies chart-specific overrides. Returns a flat config object consumed by the .tsx component. Supports styleOverrides from Playground.',
    exports: ['createXxxStyles()', 'default style object'],
    pattern: 'Spread chartTheme → override with chart-specific values → export.',
    code: `import { tokens, seriesPalette } from '../../../theme/tokens';
import { chartTheme } from '../../../theme/chartTheme';

export const barStyles = {
  ...chartTheme,
  bar: {
    primary: seriesPalette[0],
    gap: 4,
    borderRadius: 2,
  },
};`,
  },
  {
    id: 'motion',
    title: 'Chart Motion (.motion.ts)',
    description: 'Calls a motion factory with chart-specific defaults. Exports both a factory function (for Playground) and static defaults (for zero-config). The .tsx component uses the static export by default, or motionOverrides from Playground.',
    exports: ['create*Motion(params)', 'static variant exports'],
    pattern: 'Factory + static defaults: createXxxMotion() → __defaults → named exports.',
    code: `import { createStaggerScale } from '../../../lib/motionFactories';

export function createBarChartMotion(params?: MotionParams) {
  const barVariants = createStaggerScale({
    prop: 'scaleY', origin: 'bottom',
    duration: params?.duration ?? 0.5,
  });
  return { barVariants };
}

const __defaults = createBarChartMotion();
export const barVariants = __defaults.barVariants;`,
  },
  {
    id: 'data',
    title: 'Chart Data (.data.ts)',
    description: 'Contains static demo data, fromExportRows() for parsing external CSVs, toExportRows() for exporting, and resolveData() which is the single entry point used by the component.',
    exports: ['resolveData(extRows?)', 'toExportRows()', 'fromExportRows()', 'static data'],
    pattern: 'resolveData() returns { data, domains } — component never touches raw arrays.',
    code: `export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : barData;
  return {
    barData: data,
    xDomain: data.map(d => d.name),
    yDomain: [0, Math.max(...data.map(d => d.value)) * 1.1],
  };
}`,
  },
  {
    id: 'meta',
    title: 'Chart Meta (.meta.ts)',
    description: 'Declares chart identity: id, title, category, tags, thumbnail config, and lazy component import. This is what the registry glob-imports. The meta file is the chart\'s "birth certificate".',
    exports: ['xxxChartMeta: ChartMeta'],
    pattern: 'One const export matching ChartMeta interface. Auto-discovered by glob.',
    code: `export const barChartMeta: ChartMeta = {
  id: 'bar',
  title: 'Bar Chart',
  category: 'comparison',
  tags: ['categorical', 'vertical', 'ranking'],
  thumbWidth: 1, thumbHeight: 1,
};`,
  },
  {
    id: 'component',
    title: 'Chart Component (.tsx)',
    description: 'The main React component. Calls resolveData() to get data and domains, imports styles and motion variants, builds visx scales, renders SVG with Framer Motion animations, handles tooltips and annotations.',
    exports: ['XxxChart: React.FC<ChartProps>'],
    pattern: 'resolveData → scales → SVG Group → animated elements → tooltip.',
    code: `export function BarChart({ width, height, externalData, ...props }: ChartProps) {
  const mergedStyles = deepMerge(barStyles, props.styleOverrides);
  const { barData, xDomain, yDomain } = resolveData(externalData);
  const variants = props.motionOverrides?.barVariants ?? barVariants;

  // Build scales from resolved domains
  const xScale = scaleBand({ domain: xDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0] });

  return <svg>...</svg>;
}`,
  },
  {
    id: 'schema',
    title: 'Playground Schema (.schema.ts)',
    description: 'Optional file declaring Playground controls: sliders, color pickers, toggles, and dropdowns. Includes buildVariants() to convert flat params into Framer Motion Variants. Only needed for charts with Playground support.',
    exports: ['xxxSchema: ChartSchema'],
    pattern: 'Control descriptors + buildVariants() factory.',
    code: `export const barSchema: ChartSchema = {
  chartType: 'bar',
  styleControls: [
    { key: 'bar.primary', label: 'Bar color', type: 'color' },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', type: 'number' },
  ],
  buildVariants: (params) => ({ ... }),
};`,
  },
  {
    id: 'svg-out',
    title: 'Rendered SVG Output',
    description: 'The final <svg> element rendered by the chart component. Contains visx-generated elements (bars, paths, axes, grids) wrapped in Framer Motion for animation. Exportable as PNG, SVG, or data formats.',
    exports: [],
    pattern: 'Standard SVG with visx primitives and Framer Motion wrappers.',
    code: `<svg width={width} height={height}>
  <Group top={margin.top} left={margin.left}>
    <GridRows scale={yScale} width={innerWidth} />
    {barData.map((d, i) => (
      <motion.rect
        key={d.name}
        custom={i}
        variants={barVariants}
        initial="hidden"
        animate="visible"
        x={xScale(d.name)} y={yScale(d.value)}
        width={xScale.bandwidth()} height={innerHeight - yScale(d.value)}
        fill={styles.bar.primary}
      />
    ))}
    <AxisBottom scale={xScale} top={innerHeight} />
  </Group>
</svg>`,
  },
  {
    id: 'playground',
    title: 'Playground Modal',
    description: 'Interactive control panel that reads .schema.ts to generate sliders, pickers, and toggles. Changes flow through unflattenOverrides() → buildVariants() → deepMerge() to produce live style and motion overrides.',
    exports: [],
    pattern: 'Schema-driven UI: controls → flat map → unflatten → merge → re-render.',
    code: `// In PlaygroundModal:
const overrides = unflattenOverrides(flatMap);
const motionResult = schema.buildVariants(overrides.motion);
const styleResult = deepMerge(defaultStyles, overrides.styles);

<ChartComponent
  styleOverrides={styleResult}
  motionOverrides={motionResult}
/>`,
  },
];

/* ═══════════════════ Pipeline Steps ═══════════════════ */

export interface PipelineStep {
  number: number;
  label: string;
  desc: string;
  files: string[];
}

export const RENDER_PIPELINE: PipelineStep[] = [
  {
    number: 1,
    label: 'Resolve Data',
    desc: 'Component calls resolveData(externalData). If external rows are provided, fromExportRows() parses them into typed datums. Otherwise, static data is used. Domains are computed from whichever source.',
    files: ['.data.ts'],
  },
  {
    number: 2,
    label: 'Merge Styles',
    desc: 'Default styles (tokens + chartTheme + chart-specific) are deep-merged with any styleOverrides from Playground or props.',
    files: ['.styles.ts', 'tokens.ts', 'chartTheme.ts'],
  },
  {
    number: 3,
    label: 'Build Scales',
    desc: 'visx scale functions (scaleBand, scaleLinear, scaleTime, etc.) are created from the resolved domains and the available pixel dimensions (width - margins).',
    files: ['.tsx'],
  },
  {
    number: 4,
    label: 'Animate',
    desc: 'Framer Motion variants (from .motion.ts or motionOverrides) drive entrance animations. Each element receives a custom index for stagger timing.',
    files: ['.motion.ts', 'motionFactories.ts'],
  },
  {
    number: 5,
    label: 'Render SVG',
    desc: 'visx primitives (Group, LinePath, AreaClosed, etc.) render the chart geometry. Axes, grids, tooltips, and annotations are layered on top.',
    files: ['.tsx'],
  },
];
