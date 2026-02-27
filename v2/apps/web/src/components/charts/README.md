# Charts Components

Dedicated chart components built with [visx](https://airbnb.io/visx/) (Airbnb's low-level
D3-based React visualization library). These render as pure SVG with no runtime
dependency on heavier charting libraries like Recharts or Plotly.

All colors come from the unified `ztris` palette at `@/lib/ztris-palette.ts`.

---

## Components

### `VisxWaterfall`

**File:** `visx-waterfall.tsx`

Financial waterfall chart that shows cumulative additions and subtractions
leading to a final total. Used on the **waterfall page**
(`project/[id]/waterfall/page.tsx`).

#### Exports

| Export | Type | Description |
|---|---|---|
| `VisxWaterfall` | Component | Responsive wrapper (renders via `ParentSize`) |

#### Props: `VisxWaterfallProps`

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` | `WaterfallData` | required | Labels, values, and measure types |
| `height` | `number` | `700` | Container height in pixels |

#### Data format: `WaterfallData`

```ts
interface WaterfallData {
  labels: string[];   // Bar labels (e.g. node names)
  values: number[];   // Numeric value for each bar
  measures: string[]; // "absolute", "relative", or "total" per bar
}
```

- `"absolute"` -- bar starts from zero (used for the first bar or standalone totals)
- `"relative"` -- bar stacks on the running total (positive = up, negative = down)
- `"total"` -- renders as a neutral gray bar representing a subtotal/total

#### Visual behavior

- Bars colored by role: teal-500 for absolute, gray for total, green/red for
  positive/negative relative values.
- Dashed connector lines link the top of each bar to the next.
- Value labels appear above positive bars and below negative bars.
- Numbers formatted with `de-DE` locale (dot thousands, no decimals).
- Hover dims the bar slightly (opacity 0.85).
- Long x-axis labels truncated at 16 characters with an ellipsis.

---

## Related chart components (outside this directory)

These are not in `components/charts/` but share the same visx + ztris-palette
pattern and may be moved here in a future refactor.

### `DistributionChartPreview` -- `components/shared/distribution-chart.tsx`

Histogram + theoretical PDF overlay for 11 probability distributions (Normal,
Uniform, Triangular, Exponential, Poisson, Binomial, Lognormal, Geometric,
Weibull, Beta, Hypergeometric). Used in the node form dialog and
simulation shape modal. Companion exports: `DistributionParams` (parameter
editor), `DistParam` (single input), `getDistributionChartData` (data generator),
`DistributionShape` interface, `defaultDistShape`, `DISTRIBUTION_NAMES`.

### `UniteChart` -- `components/scenery/unite-chart.tsx`

Interactive drag-to-edit area/line chart for scenery year values. Points are
draggable when unlocked. Used inside the Unite modal.

---

## Visx modules used

| Module | Purpose |
|---|---|
| `@visx/scale` | `scaleBand`, `scaleLinear`, `scalePoint` |
| `@visx/axis` | `AxisBottom`, `AxisLeft` |
| `@visx/grid` | `GridRows` |
| `@visx/group` | `Group` (SVG `<g>` with transform) |
| `@visx/shape` | `AreaClosed`, `LinePath` |
| `@visx/curve` | `curveMonotoneX` (smooth interpolation) |
| `@visx/responsive` | `ParentSize` (responsive container) |

---

## Responsive behavior

Every chart follows the same pattern:

1. An outer `<div>` sets a fixed `height` (default 700px for waterfall, 260px
   for distribution, 250px for unite) and `width: 100%`.
2. `<ParentSize>` measures the actual available width/height and passes them to
   the inner SVG renderer.
3. The SVG fills the measured dimensions exactly, with configurable margins for
   axes and labels.

Charts render nothing (`null`) when measured dimensions are zero, avoiding
flash-of-empty-SVG during layout.

---

## Key patterns

- **"use client"** -- all chart files are client components (required for hooks
  and DOM measurement).
- **Memoized scales** -- `useMemo` wraps every `scaleBand`/`scaleLinear` call to
  avoid re-computing on every render.
- **Inner/outer split** -- a thin outer component handles responsive sizing; a
  pure inner component receives concrete `width`/`height` and does all rendering.
- **de-DE locale formatting** -- numbers use `toLocaleString("de-DE")` for
  European-style thousand separators consistent with the rest of the app.
- **ztris palette** -- all fill/stroke colors reference `ztris.*` tokens, never
  raw hex values (except axis/grid grays).
