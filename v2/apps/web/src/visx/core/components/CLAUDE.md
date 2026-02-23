# core/components — Shared UI Primitives for Chart Rendering

Reusable React components that every chart in the library consumes. Organized into **frame components** (SVG scaffolding), **overlays** (data decorations), **axes** (smart label truncation), **legend** (interactive series toggle), **zoom** (pan/brush controls), and **card** (the showcase shell wrapping each chart).

## Import

```ts
import {
  CartesianFrame, RadialFrame, MatrixFrame,
  AnimatedElement, ChartTooltip, ChartErrorBoundary,
  DataTableOverlay, AnnotationLayer,
  // axes
  SmartAxisBottom, SmartAxisLeft, SmartAxisRight, SmartTickLabel,
  AxisTitle, AxisLabelTooltip, useAxisLabelTooltip,
  // legend
  InteractiveLegend, LegendSwatch,
  // zoom
  ZoomControls, AxisZoomStrip,
  // overlays
  DropLine, DataLabel, ReferenceLine, Trendline, ErrorBar,
  ChartTitle, LeaderLine, UpDownBar, SeriesLine, AnnotationRenderer,
  // card
  ChartShell, ChartToolbar, FullscreenModal, EmbedModal,
  AnnotationToolbar, AnnotationEditor, AnnotationProvider,
} from '@core/components';
```

## Directory Structure

```
components/
├── index.ts                        # Barrel — re-exports everything below
├── CartesianFrame.tsx              # SVG scaffold for X/Y charts
├── RadialFrame.tsx                 # SVG scaffold for polar/radial charts
├── MatrixFrame.tsx                 # SVG scaffold for row/col matrix charts
├── AnimatedElement.tsx             # Re-export from @core/motion/AnimatedElement
├── ChartTooltip.tsx                # Generic tooltip (follow or fixed mode)
├── ChartErrorBoundary.tsx          # React error boundary with retry
├── DataTableOverlay.tsx            # Tabular data overlay
├── AnnotationLayer.tsx             # SVG group rendering annotations
├── axes/                           # Smart auto-truncating axis system
│   ├── SmartAxisBottom.tsx
│   ├── SmartAxisLeft.tsx
│   ├── SmartAxisRight.tsx
│   ├── SmartTickLabel.tsx          # Binary-search label truncation
│   ├── AxisTitle.tsx               # Axis title positioning
│   ├── AxisLabelTooltip.tsx        # HTML tooltip for truncated labels
│   ├── axisLabelUtils.ts          # measureLabel, truncateLabel, computeMaxLabelWidth
│   └── axisDefaults.ts            # Truncation thresholds and tooltip timing constants
├── legend/
│   ├── InteractiveLegend.tsx       # Clickable toggle legend
│   └── LegendSwatch.tsx           # 8 swatch shapes
├── zoom/
│   ├── ZoomControls.tsx            # +/- buttons + Reset
│   └── AxisZoomStrip.tsx           # Brush/pan strip below X-axis
├── overlays/                       # Data decoration primitives
│   ├── DropLine.tsx                # Crosshair line from point to axis
│   ├── DataLabel.tsx               # Positioned text on data points
│   ├── ReferenceLine.tsx           # Annotated reference line
│   ├── Trendline.tsx               # Linear/exponential/moving-average
│   ├── ErrorBar.tsx                # I-beam error indicators
│   ├── ChartTitle.tsx              # SVG title + subtitle
│   ├── LeaderLine.tsx              # Pie/donut label connectors
│   ├── UpDownBar.tsx               # Gain/loss colored bars
│   ├── SeriesLine.tsx              # Stacked bar segment connectors
│   ├── AnnotationRenderer.tsx      # Renders point/line/range/callout/shape annotations
│   ├── AnnotationRenderer.styles.ts
│   └── AnnotationRenderer.motion.ts
└── card/                           # Chart showcase shell
    ├── ChartShell.tsx              # Main wrapper: title, toolbar, annotations, responsive
    ├── Toolbar.tsx                 # Kebab menu with export/embed/annotate actions
    ├── FullscreenModal.tsx         # Full-viewport expanded chart view
    ├── EmbedModal.tsx              # Iframe embed code generator
    ├── AnnotationToolbar.tsx       # Annotation type picker
    ├── AnnotationEditor.tsx        # Property editor for selected annotation
    ├── AnnotationContext.tsx        # React context for annotation creation
    └── ZoomOverlay.tsx             # Re-export of ZoomControls
```

---

## Frame Components

Three SVG scaffold components that eliminate boilerplate. Every chart should use one of these.

### CartesianFrame

The primary frame for any chart with X and Y axes. Renders `<svg>` + `<Group>` + `<GridRows>` + baseline + axes.

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `width` | `number` | required | Total SVG width |
| `height` | `number` | required | Total SVG height |
| `margin` | `{top,right,bottom,left}` | required | Chart margins |
| `xScale` | `AxisScale` | required | visx/d3 scale for X axis |
| `yScale` | `AxisScale` | required | visx/d3 scale for Y axis |
| `axis` | axis config object | required | Colors, font sizes, baseline styling |
| `grid` | grid config object | required | Grid line stroke, opacity, dasharray |
| `useSmartAxis` | `boolean` | `false` | Use SmartAxis (auto-truncation) vs vanilla visx |
| `showRightAxis` | `boolean` | `false` | Enable dual Y-axis |
| `yScaleRight` | `AxisScale` | - | Scale for right axis |
| `showGridColumns` | `boolean` | `false` | Show vertical grid lines |
| `baseline` | `boolean` | `true` | Show baseline at y=innerHeight |
| `svgRef` | `Ref<SVGSVGElement>` | - | Forwarded ref to `<svg>` |
| `onLabelTooltip` | callback | - | SmartAxis truncated label tooltip |
| `tickFormatX/Y` | `(v: unknown) => string` | - | Tick formatters |
| `numTicksX/Y` | `number` | auto/5 | Tick count |
| `tickValuesX/Y` | `number[]` | - | Explicit tick positions |
| `xAxisTitle/yAxisTitle` | `string` | - | Axis titles |

**Behavior:**
- Returns `null` if innerWidth or innerHeight <= 0
- `children` are rendered inside the `<Group>` between grid and axes
- When `useSmartAxis=true`, uses SmartAxisBottom/Left/Right with auto-truncation
- When `useSmartAxis=false`, uses raw visx AxisBottom/AxisLeft with hidden tick marks (Economist style)

**Usage pattern:**
```tsx
<CartesianFrame
  width={chartWidth} height={chartHeight} margin={margin}
  xScale={xScale} yScale={yScale}
  axis={mergedStyles.axis} grid={mergedStyles.grid}
  useSmartAxis
  svgRef={svgRef}
  numTicksX={tickCount}
  tickFormatX={formatDate as (v: unknown) => string}
  tickFormatY={formatValue as (v: unknown) => string}
  onLabelTooltip={onLabelTooltip}
>
  {/* Chart-specific SVG elements go here */}
  <AreaClosed ... />
  <LinePath ... />
</CartesianFrame>
```

### RadialFrame

SVG scaffold for radial/polar charts (Pie, Radar, Gauge, Sunburst, etc.).

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `width` | `number` | required | Total SVG width |
| `height` | `number` | required | Total SVG height |
| `padding` | `number` | `0` | Subtracted from each side before radius calc |
| `centerYRatio` | `number` | `0.5` | Vertical center position (0.65 = lower, for gauges) |
| `svgRef` | `Ref<SVGSVGElement>` | - | Forwarded ref |
| `children` | `ReactNode | (ctx: RadialContext) => ReactNode` | required | Render prop or static |

**RadialContext** (passed to render-prop children):
- `centerX`, `centerY`: Center coordinates relative to SVG
- `radius`: `Math.min(innerW, innerH) / 2`
- `innerWidth`, `innerHeight`: Dimensions after padding

**Behavior:**
- Returns `null` if innerWidth, innerHeight, or radius <= 0
- `<Group>` is positioned at `(centerX, centerY)`, so children draw relative to (0,0) = center

### MatrixFrame

SVG scaffold for matrix/grid charts (Heatmap, Correlation Matrix, Confusion Matrix).

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `rowScale` | `ScaleBand<string>` | required | Band scale for rows |
| `colScale` | `ScaleBand<string>` | required | Band scale for columns |
| `showRowLabels/showColLabels` | `boolean` | `true` | Show labels |
| `colLabelPosition` | `'top' | 'bottom'` | `'bottom'` | Column label position |
| `colLabelRotation` | `number` | `0` | Rotation in degrees |
| `useSmartAxis` | `boolean` | `false` | Use SmartAxis instead of manual text |
| `colTitle/rowTitle` | `string` | - | Axis titles |
| `labelStyle/titleStyle` | object | theme defaults | Styling overrides |
| `colLabelProps/rowLabelProps` | function | - | Per-label customization callback |

**Two rendering modes:**
1. `useSmartAxis=false` (default): Renders manual `<text>` labels with full control via `colLabelProps`/`rowLabelProps`
2. `useSmartAxis=true`: Uses SmartAxisBottom/Left for automatic truncation

---

## Axes System (`axes/`)

Smart axis components that wrap visx axes with automatic label truncation and overflow tooltips.

### How Truncation Works

1. `SmartAxisBottom` computes available width per tick: `innerWidth / numTicks - 4px gap`
2. `SmartTickLabel` uses binary search (`truncateLabel`) to find the longest prefix that fits
3. Truncated labels show ellipsis (`...`) and `cursor: help`
4. On hover, truncated labels fire `onShowTooltip` → `AxisLabelTooltip` renders the full text
5. Non-truncated labels have `pointerEvents: none` so they don't steal chart interactions

### Key Functions in `axisLabelUtils.ts`

| Function | Purpose |
|----------|---------|
| `measureLabel(text, font)` | Measures pixel width via `@visx/text`. Falls back to char-ratio estimate for SSR. |
| `truncateLabel(text, maxWidthPx, font)` | Binary-search truncation. Returns `{ text, isTruncated }`. |
| `computeMaxLabelWidth(innerWidth, numTicks)` | Max px per bottom-axis tick label. |
| `computeMaxLeftLabelWidth(marginLeft)` | Max px for left/right axis labels (margin - 12px). |
| `estimateAxisMargin(labels, font, padding)` | Estimates ideal margin to fit all labels without truncation. |

### Constants in `axisDefaults.ts`

| Constant | Value | Purpose |
|----------|-------|---------|
| `minPxPerTick` | 40 | Minimum pixels per tick before truncation |
| `maxLabelLength` | 20 | Fallback max chars |
| `labelGapPx` | 4 | Padding between adjacent labels |
| `ssrCharWidthRatio` | 0.6 | SSR char width as fraction of fontSize |
| `tooltipEnterDelay` | 200ms | Delay before tooltip appears |
| `tooltipEnterDuration` | 150ms | Fade-in duration |
| `tooltipExitDuration` | 100ms | Fade-out duration |
| `tooltipWarmWindow` | 300ms | Sequential tooltips skip delay |

### SmartAxis Props (shared across Bottom/Left/Right)

All three extend `SharedAxisProps<Scale>` from visx plus:

| Prop | Type | Description |
|------|------|-------------|
| `innerWidth` | `number` | Chart inner width (Bottom) or not needed (Left/Right) |
| `marginLeft/marginRight` | `number` | Margin for truncation calculation (Left/Right) |
| `title` | `string` | Optional axis title |
| `titleProps` | `{fill, fontSize, fontFamily, fontWeight}` | Title styling |
| `maxLabelLength` | `number` | Override truncation width |
| `onLabelTooltip` | `(state | null) => void` | Truncated label tooltip callback |

### AxisLabelTooltip

HTML `<div>` tooltip rendered after the `</svg>`. Uses CSS transitions (not Framer Motion) for entrance/exit. Respects `prefers-reduced-motion`.

```tsx
const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

<CartesianFrame onLabelTooltip={onLabelTooltip} useSmartAxis ... />
<AxisLabelTooltip tooltip={axisTooltip} />
```

---

## Legend (`legend/`)

### InteractiveLegend

Clickable legend items that toggle series visibility. Works with `useSeriesToggle` hook from `@core/hooks`.

**Props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `items` | `LegendItem[]` | required | `{ key, label, color, shape?, secondaryColor?, dashArray? }` |
| `isVisible` | `(key: string) => boolean` | required | From `useSeriesToggle` |
| `onToggle` | `(key: string) => void` | required | From `useSeriesToggle` |
| `shape` | `LegendShape` | `'square'` | Default swatch shape |
| `position` | `'top' | 'bottom' | 'left' | 'right'` | `'right'` | Layout position |
| `overlay` | `boolean` | `false` | Absolute positioning over chart |
| `align` | `'start' | 'center' | 'end'` | `'center'` | Horizontal alignment (top/bottom) |
| `maxColumns` | `number` | unlimited | Max columns for horizontal wrapping |

**Layout constants:**
- `LEGEND_WIDTH = 120` — side panel width
- `LEGEND_HEIGHT = 36` — top/bottom row height

**Swatch shapes:** `'square' | 'circle' | 'line' | 'dashed-line' | 'diamond' | 'line-dot' | 'ring' | 'gradient'`

Per-item shapes override the global `shape` prop. Disabled items show at 40% opacity with strikethrough text.

---

## Zoom Controls (`zoom/`)

### ZoomControls

Positioned absolutely over the chart area. Shows Reset / + / - buttons.

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `isZoomed` | `boolean` | Whether chart is currently zoomed |
| `onReset` | `() => void` | Reset to full domain |
| `onZoomIn` | `() => void` | Optional zoom in handler |
| `onZoomOut` | `() => void` | Optional zoom out handler |
| `marginBottom/marginRight` | `number` | Offset from chart edge |

Returns `null` if neither `onZoomIn` nor `onZoomOut` provided.

### AxisZoomStrip

SVG brush strip rendered below the X-axis. Supports:

1. **Brush**: Click and drag on empty track to select a range
2. **Pan**: Grab the filled range segment and drag to pan
3. **Handle resize**: Drag left/right handles to adjust zoom bounds
4. **Double-click**: Reset zoom

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `innerWidth` | `number` | Chart inner width |
| `innerHeight` | `number` | Chart inner height (positions strip below) |
| `zoomDomain` | `[number, number] | null` | Current zoom range |
| `fullDomain` | `[number, number]` | Full unzoomed domain |
| `onBrushEnd` | `(domain) => void` | Brush selection callback |
| `onPan` | `(deltaPx, pxWidth) => void` | Pan callback |
| `onReset` | `() => void` | Reset callback |

Returns `null` when not zoomed and not actively brushing.

---

## Overlay Primitives (`overlays/`)

SVG decorations rendered on top of chart data. All use `pointerEvents: 'none'` to avoid intercepting chart interactions.

### DropLine
Dashed crosshair line from a data point to an axis. Used in tooltips.
```tsx
<DropLine x={xPos} y={0} target={innerHeight} orientation="vertical" strokeDasharray="4,3" />
```

### DataLabel
Positioned text label on data points. Directional offset (`up/down/left/right`).
```tsx
<DataLabel x={barX} y={barY} value="$1.2M" direction="up" offset={6} />
```

### ReferenceLine
Annotated horizontal or vertical reference line with optional Framer Motion animation. Converts data values to pixel positions via a scale function.
```tsx
<ReferenceLine value={target} scale={yScale} orientation="horizontal" length={innerWidth} label="Target" animate />
```

### Trendline
Renders a computed trend overlay from pre-scaled pixel coordinates.

| Type | Algorithm |
|------|-----------|
| `'linear'` | Least-squares linear regression |
| `'exponential'` | Log-transform + linear regression |
| `'moving-average'` | Windowed average (default window=5) |
| `'polynomial'` | Not implemented (returns null) |

```tsx
<Trendline data={pixelPoints} type="linear" animate />
```

### ErrorBar
I-beam shaped error indicator (vertical stem + upper/lower caps). Uses `AnimatedElement` for staggered animation.
```tsx
<ErrorBar x={barCenter} upper={yUpper} lower={yLower} capWidth={8} animate animationIndex={i} />
```

### ChartTitle
SVG text element for title + subtitle inside the chart area.
```tsx
<ChartTitle title="Revenue Forecast" subtitle="2024-2028" x={0} y={-12} />
```

### LeaderLine
Two-segment elbow connector used in pie/donut charts. Path: `start → elbow → end`.
```tsx
<LeaderLine x1={arcEdgeX} y1={arcEdgeY} mx={elbowX} my={elbowY} x2={labelX} y2={labelY} />
```

### UpDownBar
Colored rectangle showing gain/loss between two values. Green for up, red for down (colors from theme tokens).
```tsx
<UpDownBar x={barX} yTop={yHigh} yBottom={yLow} width={barW} isUp={gain > 0} />
```

### SeriesLine
Thin connecting line between stacked bar segments across categories (Excel "Series Lines" feature).
```tsx
<SeriesLine points={[{x: x1, y: y1}, {x: x2, y: y2}]} />
```

### AnnotationRenderer

Renders a single annotation by type. Delegates to internal sub-renderers:

| Type | Renderer | Visual |
|------|----------|--------|
| `'point'` | `PointRenderer` | Marker (circle/diamond/triangle/cross) + optional connector + label |
| `'line'` | `LineRenderer` | Dashed line (horizontal or vertical) with label |
| `'range'` | `RangeRenderer` | Semi-transparent filled rectangle |
| `'callout'` | `CalloutRenderer` | Connector line + dot + floating label box |
| `'shape'` | `ShapeRenderer` | Circle or rectangle highlight region |

Each type has Framer Motion animation variants defined in `AnnotationRenderer.motion.ts`. All animations delay 1.0s after chart entrance (so the chart animates first).

Style tokens are in `AnnotationRenderer.styles.ts` (colors, sizes, opacity defaults, selection ring).

---

## Card System (`card/`)

The showcase shell that wraps every chart on the grid page.

### ChartShell

The main container component. Provides the complete chart card UI:

1. **Red accent rule** at top (Economist style)
2. **Header**: Drag handle + title/subtitle + ChartToolbar
3. **Annotation toolbar** (when editing)
4. **Chart area**: `<ParentSize>` for responsive sizing + `<ChartErrorBoundary>`
5. **Source line** at bottom
6. **Modals**: Fullscreen and Embed

**Render prop children** receive:
```ts
{
  width: number;
  height: number;
  animate: boolean;          // false during export capture
  annotations: Annotation[];
  editorActive: boolean;
  selectedAnnotationId: string | null;
  onAnnotationSelect: (id, screenPos?) => void;
  externalData?: ExportRow[];  // from data import
}
```

**Key behaviors:**
- Manages full annotation CRUD lifecycle (create, read, update, delete, duplicate)
- Disables animation during SVG export capture to get static snapshots
- Extracts legend items from HTML `.legend-btn` elements and bakes them into SVG for export via `bakeLegendIntoSvg`

### ChartToolbar

Kebab menu (`...` button) with hierarchical actions:

| Action | Key | Description |
|--------|-----|-------------|
| View fullscreen | `fullscreen` | Opens FullscreenModal |
| Print chart | `print` | `window.print()` |
| Download as... | submenu | PNG, JPEG, SVG, CSV, Excel, JSON |
| Upload data... | submenu | Excel (.xlsx) or JSON file import |
| View data table | `data` | Opens DataTableOverlay |
| Embed chart | `embed` | Opens EmbedModal |
| Configure chart | `configure` | Navigates to `/playground/{chartType}` |
| Toggle annotations | `toggle-annotations` | Show/hide all |
| Edit annotations | `edit-annotations` | Enter annotation editor mode |
| Annotate with Excalidraw | `annotate-excalidraw` | Capture SVG → navigate to annotate page |

All export functions are lazy-loaded via dynamic `import()` to keep bundle size small.

### AnnotationContext

React context for the annotation creation flow. Consumed by `AnnotationLayer` to know when click-to-place is active.

```ts
interface AnnotationContextValue {
  creatingType: AnnotationType | null;
  onCreate: (annotation: Annotation) => void;
}
```

### AnnotationEditor

Floating property editor that appears when an annotation is selected. Provides type-specific fields:

| Type | Editable Fields |
|------|----------------|
| Point | X, Y, marker shape, size |
| Line | Orientation, value, stroke width, dash pattern |
| Range | Orientation, from, to |
| Callout | X, Y, title, subtitle |
| Shape | Shape type, X, Y, radius/width/height |

All types also get: label, color (8-color palette), opacity slider, and actions (hide/duplicate/delete).

---

## Relationship to Hooks

These components work with hooks from `@core/hooks`:

| Component | Hook | Connection |
|-----------|------|------------|
| `ChartTooltip` | `useChartTooltip()` | Spread `tooltipProps` + `tooltipStyle` |
| `InteractiveLegend` | `useSeriesToggle(keys)` | `isVisible` + `toggleSeries` |
| `InteractiveLegend` | `useChartLegend(opts)` | Computes `chartWidth/chartHeight` accounting for legend |
| `ZoomControls` + `AxisZoomStrip` | `useZoomableChart(opts)` | `isZoomed`, `resetZoom`, `zoomIn`, `zoomOut`, `zoomDomain`, etc. |
| `SmartAxis*` | `useAxisLabelTooltip()` | `onLabelTooltip` callback + `AxisLabelTooltip` |
| `AnimatedElement` | (internal) | Uses `useReducedMotion()` from Framer Motion |

## Design Decisions

- **Frames return `null` on invalid dimensions** — prevents SVG rendering errors when containers are collapsed
- **SVG `overflow: 'visible'`** — allows axis labels and tooltips to extend beyond chart bounds
- **`pointerEvents: 'none'` on decorative overlays** — prevents data labels, reference lines, etc. from stealing mouse events from interactive chart elements
- **Lazy export imports** — PNG/SVG/CSV export modules are dynamically imported to avoid bloating the initial bundle
- **Animation disabling during export** — `ChartShell` sets `animate=false` during SVG capture so Framer Motion elements render in their final state
- **Tabular nums** (`fontVariantNumeric: 'tabular-nums'`) — used on axis tick labels to prevent layout shift when numbers change


<claude-mem-context>
# Recent Activity

<!-- This section is auto-generated by claude-mem. Edit content outside the tags. -->

### Feb 19, 2026

| ID | Time | T | Title | Read |
|----|------|---|-------|------|
| #18308 | 11:21 PM | 🔴 | AnimatedElement Type Safety: Replace 'as any' with Explicit Type | ~381 |
| #18274 | 11:19 PM | 🔵 | AnimatedElement Component: Motion-Aware SVG Element Wrapper | ~566 |
| #18246 | 11:00 PM | 🔵 | Code Audit Report: Core Module Type Safety and Validation Issues | ~738 |
</claude-mem-context>