# Inspect Module — Interaction Analysis

Cross-scenario, cross-year comparison of the tier-0 KPI (e.g. Total Revenue).
Users pick two data points — any combination of scenario and year — and the module
decomposes the change into per-node driver impacts using OAT (one-at-a-time)
perturbation analysis.

## Directory Structure

```
inspect/
  page.tsx              — Overview page: scenario cards + inline analysis
  compare/
    page.tsx            — Compare page: waterfall chart + full breakdown
  ScenarioCard.tsx      — Bar chart card for a single scenario
  ImpactCards.tsx       — Stacked impact cards with proportional bars
  ImpactTable.tsx       — Tabular view of impacts (old/new values, delta, %)
  InlineWaterfall.tsx   — Pure-SVG waterfall chart (no external chart library)
  CLAUDE.md             — LLM context file (auto-generated)
  README.md             — This file
```

## Two-Page Architecture

### 1. Overview (`page.tsx`)

Route: `/project/[id]/inspect`

Displays one `ScenarioCard` per scenario in a responsive grid. Each card shows
the tier-0 value as a bar chart across all project years. The user clicks bars
to select Point A and Point B. Once both are selected, inline analysis appears
below the grid:

- **KPI Comparison Hero** — side-by-side Point A / Point B values with
  absolute and percentage delta.
- **Driver Breakdown** — `ImpactCards` showing each node's contribution.
- **Details** — `ImpactTable` with old value, new value, impact, and %.
- **Floating selection bar** — fixed bottom bar showing current A/B selections
  with clear buttons.

A "Waterfall" button navigates to the compare page with the current selection
encoded as URL parameters.

### 2. Compare (`compare/page.tsx`)

Route: `/project/[id]/inspect/compare?sa=0&ya=2024&sb=1&yb=2026`

Receives the two data points via search params and renders a full-page analysis:

- **KPI Comparison Hero** (same layout as overview)
- **InlineWaterfall** — SVG waterfall decomposing the tier-0 delta into
  individual node contributions, with absolute start/end bars and relative
  intermediate bars connected by dashed lines.
- **Driver Breakdown** — `ImpactCards`
- **Details** — `ImpactTable`

A "Full view" link navigates to the dedicated waterfall page at
`/project/[id]/waterfall?scenery=<sa>&year1=<ya>&year2=<yb>`.

## URL Parameter Scheme

| Param | Type | Description |
|-------|------|-------------|
| `sa`  | int  | Scenery index for Point A (0-based) |
| `ya`  | string | Year for Point A (e.g. `"2024"`) |
| `sb`  | int  | Scenery index for Point B (0-based) |
| `yb`  | string | Year for Point B (e.g. `"2026"`) |

These params are only used by the compare page. The overview page holds
selection state locally via `useState`.

## Point A / Point B Selection UX

Selection is managed in the overview page via `handleSelectPoint`:

1. **First click** sets Point A.
2. **Second click** (different bar) sets Point B. Inline analysis appears.
3. **Third+ click** replaces Point B.
4. **Clicking an existing Point A** deselects it and promotes B to A.
5. **Clicking an existing Point B** deselects it.
6. The floating bar at the bottom shows current selections with X buttons for
   clearing individual points.

Visual feedback:
- Point A bars turn **blue** (`bg-blue-600`) with an "A" badge.
- Point B bars turn **amber** (`bg-amber-500`) with a "B" badge.
- Unselected bars are neutral gray with hover highlight.

## Data Flow

### Hooks (`src/hooks/use-impact-analysis.ts`)

#### `useScenarioOverview({ projectId })`

Fetches the project via `trpc.project.getById` and computes tier-0 values for
every scenario/year combination. Returns:

| Field | Type | Description |
|-------|------|-------------|
| `project` | object | Raw project data from tRPC |
| `overviewData` | `SceneryOverviewData[]` | Per-scenario arrays of `{ year, value }` |
| `tier0Name` | string | Display name of the tier-0 node |

Internals: `toProjectData` -> `typedNodes` -> `buildNodeMap` -> `getNodeValue`
for each (scenery, year) pair.

#### `useCompareAnalysis({ projectId, sceneryA, yearA, sceneryB, yearB, enabled? })`

Performs OAT perturbation analysis: for each non-hidden, non-tier-0 node, it
swaps that node's value from A to B while keeping everything else at A, then
measures the resulting change in tier-0. Results are sorted by absolute impact.

Returns:

| Field | Type | Description |
|-------|------|-------------|
| `impacts` | `NodeImpact[]` | Per-node impact data (name, oldValue, newValue, impact, percentage) |
| `tier0Value` | number | Tier-0 value at Point A |
| `tier0Value2` | number | Tier-0 value at Point B |
| `sceneryNameA/B` | string | Resolved scenario names |
| `tier0Name` | string | Display name |
| `waterfallData` | object or null | `{ labels, values, measures }` for InlineWaterfall |
| `modalItems` | array | Node list for InformationModal toggle UI |
| `showInfoModal` | boolean | Modal open state |
| `setShowInfoModal` | setter | Toggle modal |
| `selectedNodeIds` | Set or null | Filtered node IDs (null = all) |
| `setSelectedNodeIds` | setter | Update filter |

### InformationModal

Opened via the "Configure" button. Lets users toggle which nodes are included
in the analysis. Calls `setSelectedNodeIds` on save, which causes the
`useCompareAnalysis` memo to recompute with the filtered set.

## Component Details

### ScenarioCard

Renders a mini bar chart for one scenario. Bars are height-normalized within
each card. Accepts `pointA`/`pointB` props to render selection badges and
color-coded bars. All values formatted in `de-DE` locale.

### ImpactCards

Vertical stack of cards, one per `NodeImpact`. Each card shows:
- Letter badge (A, B, C...)
- Node name
- Percentage and absolute impact (color-coded green/red)
- Proportional bar scaled to the max absolute impact
- Old/new values labeled with Point A/B names

### ImpactTable

Standard HTML table with animated rows (Framer Motion stagger). Columns:
letter, variable name, Point A value, Point B value, impact, percentage.
Footer row shows totals.

### InlineWaterfall

Pure SVG waterfall chart (no Plotly/Recharts dependency). Features:
- Absolute bars (start/end) in black, relative bars in green/red gradients
- Dashed connector lines between bars
- Hover tooltips showing formatted values
- Responsive via `viewBox` + `aspectRatio`
- Y-axis ticks, zero line, and x-axis labels with truncation

## Dependencies

| Dependency | Usage |
|------------|-------|
| `@ztris/shared` | `NodeImpact` type, `buildNodeMap`, `getNodeValue`, `calculateDeepNodeImpact`, `toProjectData`, `typedNodes` |
| `framer-motion` | `AnimatePresence`, `motion` components, stagger/fade animations |
| `@/lib/motion` | `fadeUp`, `spring`, `staggerContainer`, `staggerItem`, `tableRowStagger` presets |
| `@/lib/utils` | `cn` (clsx + tailwind-merge) |
| `@/lib/trpc-client` | `trpc` client for `project.getById` query |
| `@/hooks/use-impact-analysis` | `useScenarioOverview`, `useCompareAnalysis` hooks |
| `@/components/shared/information-modal` | Node filter/toggle modal |
| `lucide-react` | Icons (ArrowLeft, TrendingUp, TrendingDown, etc.) |
| `next/link`, `next/navigation` | Routing (`Link`, `useRouter`, `useSearchParams`) |

## Formatting

All numeric values use `de-DE` locale formatting (dot as thousands separator,
comma as decimal separator) with euro currency suffix. This matches the V1
Angular app's locale behavior.
