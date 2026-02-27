# Simulate Page

Monte Carlo simulation runner for Ztris V2. Users configure simulation parameters,
select stochastic nodes, execute the engine client-side, and inspect results through
histograms, percentile tables, and a per-node values explorer.

Route: `/project/[id]/simulate`

---

## File Overview

| File | Purpose |
|------|---------|
| `page.tsx` | Main page component. Orchestrates state, runs the simulation engine, persists results via tRPC, and renders the full layout. |
| `SimulationConfigPanel.tsx` | Left-column form for name, description, step count, scenario/year selection, color picker, and active-node checkboxes. |
| `SimulationResultsPanel.tsx` | Alternative results layout (percentile chart + past simulations grid). Currently the main page inlines its own results area instead. |
| `HistogramChart.tsx` | Pure SVG histogram rendered from raw sample arrays. Shows bars, quartile lines (Q1/Median/Q3), and axis labels. |
| `ScatterPlot.tsx` | Pure SVG scatter plot with optional linear regression line. Accepts parallel `xs`/`ys` arrays with highlight support and automatic downsampling. |
| `NodeValuesModal.tsx` | Dialog for exploring per-node simulation values. Provides a node selector, per-node statistics, per-node histogram, and a sortable iteration table. |
| `[simId]/page.tsx` | Detail page for a single saved simulation. Shows KPI stats and per-node distribution histograms extracted from `csvData`. |

---

## Simulation Configuration Flow

### 1. Load Project Data

On mount, the page fetches the project via `trpc.project.getById` and the saved
simulation list via `trpc.simulation.list`. From the project it derives:

- **Constant nodes** -- only nodes with `type === "CONSTANT"` and a `distributionShape`
  are eligible for stochastic sampling.
- **Scenery names** -- from `project.sceneryNames` (JSON string array).
- **Year range** -- from `project.yearFrom` to `project.yearTo`.
- **Default year** -- from `project.defaultYear`, falling back to `yearFrom`.

### 2. Auto-Select First Simulation

When the simulation list loads and no simulation is being edited, the first saved
simulation is automatically loaded into the form via `loadSimulation()`.

### 3. Configure Parameters

The `SimulationConfigPanel` collects:

| Parameter | Default | Description |
|-----------|---------|-------------|
| Name | `""` | Human label for the simulation run |
| Description | `""` | Optional multiline note (textarea) |
| Steps | `1000` | Number of Monte Carlo iterations (100 -- 100,000) |
| Color | First from `ztris.simulationColors` | Visual identifier; displayed on charts and simulation cards |
| Scenario | First scenery | Which scenery set to use for node values |
| Year | Project default year | Which year column to sample from |
| Active nodes | Empty set | Checkboxes for each eligible constant node; "Select All" toggle available |

### 4. Run the Simulation

Clicking "Run Simulation" calls `handleRun()`, which:

1. Converts project data with `toProjectData(project)` and `typedNodes(project.nodes)` from `@ztris/shared`.
2. Invokes `runSimulation()` from `@ztris/shared/simulation/engine` **client-side** with the configuration object and full node/project data.
3. Receives `{ percentiles, samples, csvData }` synchronously.
4. Checks for NaN values in samples and warns via toast if found.
5. Sets results into React state, waits 300ms for the chart to paint, then captures a PNG snapshot of the percentile chart via `html-to-image` (`toPng`).
6. Creates or updates the simulation record through tRPC (`simulation.create` or `simulation.update`), persisting samples, csvData, percentiles (as `operationData`), chart image, and metadata.

### 5. Save Without Re-running

In edit mode, the "Save" button calls `handleSaveOnly()` which updates metadata
(name, description, color, node selection, scenery, year) and captures a fresh
chart image without re-executing the simulation engine.

---

## Results Display

After a simulation completes (or when a past simulation is loaded), four result
sections appear in the right two-thirds of the layout:

### Statistics Hero

Computed from raw `samples` array:
- Mean, Median (P50), Standard Deviation, 90% Range (P5--P95)
- Iteration count, Min, Max

All values are formatted in `de-DE` locale with euro currency prefix.

### Sample Distribution Histogram

Uses `HistogramChart` (pure SVG, no charting library). Bins are computed with
`sqrt(n)` heuristic capped at 30. Overlaid with dashed quartile lines at Q1 (25%),
Median (50%), and Q3 (75%) with labeled value badges.

### Percentile Distribution Chart

An `XlChart` (from the visx-based chart library at `@/visx/core/prebuilt`) of type
`xlColumnClustered`, mapping percentile labels (0% through 100%) to their values.
This chart container is captured as a PNG for thumbnail storage.

### Percentile Values Table

A simple HTML table with one header row (0%, 10%, 20%, ... 100%) and one data row
of euro-formatted values. Renders only when percentile data exists.

---

## CSV Export

The header "CSV" button calls `exportToCsv()` which:

1. Takes the `csvData` array (one record per iteration, columns = node names + `_result`).
2. Builds a semicolon-delimited CSV string (European convention).
3. Downloads it as `{simulationName}-{YYYY-MM-DD}.csv` via a temporary blob URL.

---

## Node Values Explorer Modal

`NodeValuesModal` opens via the "Explore Values" header button. It provides:

1. **Node selector dropdown** -- lists all node columns from `csvData`, excluding `_iteration` and `_result` metadata keys.
2. **Per-node statistics** -- Mean, Median, Std Dev, Min, Max, P5, P95 computed from that node's column across all iterations.
3. **Per-node histogram** -- `XlChart` column chart binned with `sqrt(n)` heuristic (capped at 25 bins).
4. **Sortable values table** -- columns: Iteration, Node Value, Tier-0 Result. Sortable by any column (click header to toggle asc/desc). Capped at 500 visible rows for performance.

---

## Simulation Detail Page

Route: `/project/[id]/simulate/[simId]`

A dedicated read-only page for a single simulation. Fetches via
`trpc.simulation.getById` and displays:

- Scenario/year badges and iteration metadata.
- KPI statistics (Mean, Median, Std Dev, Min, Max).
- Per-node distribution histograms extracted from `csvData`. Nodes with zero
  variance (non-active constants that had the same value every iteration) are
  filtered out.

---

## Past Simulations Grid

A card grid at the bottom of the main page listing all saved simulations for the
project. Each card shows:

- Chart image thumbnail (or a colored placeholder).
- Simulation name, step count, execution time, scenery, and year.
- Action buttons: view detail page (external link), edit (loads into form), delete (with confirmation dialog).

Clicking a card loads that simulation's config and results into the form.

---

## Data Flow

```
trpc.project.getById -----> project, nodes, sceneryNames, years
trpc.simulation.list -----> saved simulation list

User configures form
        |
        v
@ztris/shared: toProjectData() + typedNodes()
        |
        v
@ztris/shared: runSimulation({ projectId, steps, activeNodeIds, sceneryName, year }, nodes, projectData)
        |
        v
Returns: { samples: number[], csvData: Record<string,number>[], percentiles: Record<string,number> }
        |
        v
React state: results -> chartData, histogramData, stats (all useMemo)
        |
        v
trpc.simulation.create / update -----> persists to Postgres (Simulation model)
```

Key tRPC mutations and queries used:
- `simulation.list({ projectId })` -- fetch all simulations for the project
- `simulation.getById({ id })` -- fetch full simulation with samples and csvData
- `simulation.create(...)` -- create a new simulation record
- `simulation.update(...)` -- update an existing simulation record
- `simulation.delete({ id })` -- delete a simulation (with confirmation dialog)

---

## Dependencies

| Package | Usage |
|---------|-------|
| `@ztris/shared` | `runSimulation`, `toProjectData`, `typedNodes`, `createLogger` |
| `@/visx/core/prebuilt` | `XlChart` for percentile bar charts and per-node histograms |
| `@visx/responsive` | `ParentSize` wrapper for responsive chart sizing |
| `framer-motion` | `motion`, `AnimatePresence` for fade/stagger animations |
| `html-to-image` | `toPng` for capturing chart PNG snapshots |
| `sonner` | `toast` for success/error notifications |
| `lucide-react` | Icons (Trash2, Pencil, Download, BarChart3, TrendingUp, etc.) |
| `next/navigation` | `useRouter` for programmatic navigation |
| `@/lib/trpc-client` | `trpc` React Query hooks |
| `@/lib/ztris-palette` | `ztris` color palette including `simulationColors` |
| `@/lib/motion` | `fadeUp`, `staggerContainer`, `staggerItem`, `breathingDot` animation variants |
| `@/components/ui/*` | Button, Dialog, Input, Label, Card from the shared UI kit |
| `@/components/layout/header` | Page header with back navigation |
| `@/components/education/education-button` | Contextual help trigger for the simulate page |
