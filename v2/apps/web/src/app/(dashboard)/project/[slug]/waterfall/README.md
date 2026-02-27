# Waterfall Page

## Purpose

The waterfall page renders a financial bridge chart that decomposes the change in a
project's tier-0 (root) node between `yearFrom` and `yearTo`. Each bar in the chart
represents the marginal impact of a single tier-1 child node on the tier-0 result,
answering the question: "How much does the total change if only **this** child moves
from its year-1 value to its year-2 value while everything else stays at year-1?"

The page also shows a summary data table beneath the chart and provides a node-selector
modal so users can include or exclude specific children from the visualization.

Route: `/project/[id]/waterfall`

---

## URL / Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `nodes` | `string` (comma-separated IDs) | Pre-selects which tier-1 child nodes appear in the chart. Example: `?nodes=12,34,56`. When absent, all non-hidden children of the tier-0 node are included. |

The **scenery** (scenario) is selected via a dropdown in the header and stored in
component state (`selectedScenery` index). The **year range** (`year1` / `year2`)
comes directly from `project.yearFrom` and `project.yearTo` -- it is not
configurable via URL parameters on this page.

---

## Chart Rendering

The chart is rendered with **Visx** (D3-based React bindings), not Plotly. The
component lives at:

```
src/components/charts/visx-waterfall.tsx
```

### Data contract

The `VisxWaterfall` component accepts a `data` prop with three parallel arrays:

```ts
{
  labels: string[];   // bar labels
  values: number[];   // numeric values
  measures: string[]; // "absolute" | "total" | "" (relative)
}
```

- `"absolute"` -- standalone bar anchored at zero (the starting tier-0 value).
- `"total"` -- standalone bar anchored at zero (the ending tier-0 value).
- `""` (empty) -- relative delta bar that stacks on the running total.

### Visual details

- Band scale (x) with 25% padding; linear scale (y) with 15% vertical padding.
- Bar colors: teal-500 for absolute bars, neutral gray for total bars, green
  (`ztris.positive`) for positive deltas, red (`ztris.negative`) for negative deltas.
- Dashed connector lines link the top/bottom of each bar to the next.
- Value labels appear above positive bars and below negative bars.
- Numbers are formatted in `de-DE` locale (German thousands separator).
- Responsive via `@visx/responsive` `ParentSize` wrapper. Default height: 700px.

---

## Data Flow

### 1. Fetch project data

```
trpc.project.getById.useQuery({ id: projectId })
```

The project payload includes the full node tree (`project.nodes`) with each node's
sceneries, formulas, dynamic years, and metadata.

### 2. Build computation context

```ts
const projectData = toProjectData(project);
const allNodes     = typedNodes(project.nodes);
const nodeMap      = buildNodeMap(allNodes);    // Map<nodeId, NodeWithSceneries>
```

### 3. Identify tier-0 and its children

- **Tier-0**: the single node with `tier === 0` (the root KPI).
- **Children**: all nodes whose `parentNodeId === tier0.id` and `hiddenNode === false`.
  Filtered further by `selectedNodeIds` if the user has customized visibility.

### 4. Compute impacts (one per child)

For each child node, the page uses the **override method**:

1. Get `tier0Val1` = tier-0 value at `(scenery, year1)` using the normal formula.
2. For each child, compute `tier0WithNew` = tier-0 value at `(scenery, year1)` but
   with **that child's value replaced** by its year-2 value via
   `calculateTier0WithOverride()`.
3. `impact = tier0WithNew - tier0Val1`.

This isolates each child's contribution regardless of whether the tier-0 formula
uses addition, subtraction, multiplication, or division.

### 5. Residual ("Other") bar

If the sum of individual impacts does not equal the actual tier-0 difference
(`tier0Val2 - tier0Val1`) within a 0.01 tolerance, an "Other" bar is appended to
capture cross-effects (interaction terms from non-linear formulas).

### 6. Assemble chart arrays

```
[ tier0-start (absolute) ] + [ child impacts (relative) ] + [ Other? ] + [ tier0-end (total) ]
```

---

## Node Selector Modal

Opened via the gear icon in the header. Uses `InformationModal` from:

```
src/components/shared/information-modal.tsx
```

The modal lists **all** tier-1 children (not just currently visible ones) with their
impact value and percentage relative to `tier0BaseValue`. Users can toggle nodes
on/off. On save, `selectedNodeIds` state updates and the chart re-renders showing
only the chosen subset. The "Other" bar absorbs any excluded impacts.

---

## Interaction with the Inspect Page

The **inspect page** (`/project/[id]/inspect`) performs a similar analysis but lets
users pick **two arbitrary data points** (any scenery + year combination). When two
points are selected, the inspect page shows a "Waterfall" button in its driver
breakdown section that navigates to a detailed comparison view:

```
/project/${projectId}/inspect/compare?sa=...&ya=...&sb=...&yb=...
```

Both pages share the same `InformationModal` component and the same underlying
computation pattern (override-based impact isolation). The waterfall page is
specialized: it always compares `yearFrom` vs `yearTo` within a single scenery,
whereas inspect supports cross-scenery, cross-year comparisons.

The `nodes` query parameter on the waterfall page can also be set programmatically
by other pages to pre-filter the displayed children.

---

## Dependencies

### Internal packages

| Import | Source |
|--------|--------|
| `evaluateExpression`, `buildNodeMap`, `resolveFormulaValue`, `resolveDynamicYears`, `typedNodes`, `toProjectData` | `@ztris/shared` |
| `NodeWithSceneries`, `ProjectData`, `Formula` | `@ztris/shared` (types) |

### Components

| Component | Path |
|-----------|------|
| `VisxWaterfall` | `src/components/charts/visx-waterfall.tsx` |
| `InformationModal` | `src/components/shared/information-modal.tsx` |
| `Header` | `src/components/layout/header.tsx` |
| `Button` | `src/components/ui/button.tsx` |
| `EducationButton` | `src/components/education/education-button.tsx` |

### External libraries

| Library | Usage |
|---------|-------|
| `@visx/scale`, `@visx/axis`, `@visx/grid`, `@visx/group`, `@visx/responsive` | SVG chart rendering |
| `lucide-react` | Icons (`Settings`) |
| `next/navigation` | `useSearchParams` for reading `?nodes=` |
| `@tanstack/react-query` (via tRPC) | Server data fetching |

### Color palette

Bar colors are sourced from `src/lib/ztris-palette.ts` (`ztris.teal`, `ztris.positive`,
`ztris.negative`). Number formatting uses `de-DE` locale throughout.
