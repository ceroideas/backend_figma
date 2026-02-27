# Simulation Components

Monte Carlo simulation UI for Ztris. Users configure simulation parameters, select
which CONSTANT nodes to randomize, run the engine client-side, and view statistical
results (percentiles, histograms, per-node breakdowns).

## Directory Layout

```
components/simulation/
  shape-modal.tsx              -- Distribution picker gallery (step 1)
  simulation-shape-modal.tsx   -- Distribution parameter editor (step 2)

app/(dashboard)/project/[id]/simulate/
  page.tsx                     -- Main simulate page (orchestrator)
  SimulationConfigPanel.tsx    -- Left-column config form
  SimulationResultsPanel.tsx   -- Results display (alternate/legacy layout)
  NodeValuesModal.tsx          -- Per-node value explorer dialog
  HistogramChart.tsx           -- Raw SVG histogram with quartile lines
```

## Component Reference

### `page.tsx` (SimulatePage)

Top-level page component that owns all simulation state. Fetches the project and
its simulation list via tRPC, manages form fields (name, description, steps, color,
scenery, year, active nodes), and coordinates the run/save/load/delete lifecycle.

Key responsibilities:
- Calls `runSimulation()` from `@ztris/shared` client-side with project data
- Captures chart screenshots via `html-to-image` (`toPng`) after rendering
- Persists results through `simulation.create` / `simulation.update` tRPC mutations
- Auto-selects the first saved simulation on initial load
- Computes derived data: KPI stats (mean, median, stdDev, P5-P95), histogram bins,
  percentile chart data
- Formats all currency values in `de-DE` locale with euro sign

### `SimulationConfigPanel`

Controlled form component for simulation configuration. Pure presentational -- all
state lives in the parent page.

**Props (`SimulationConfigPanelProps`):**

| Prop | Type | Description |
|------|------|-------------|
| `name` | `string` | Simulation name |
| `description` | `string` | Optional description (textarea) |
| `steps` | `number` | Iteration count (100-100,000) |
| `selectedColor` | `string` | Hex color for charts |
| `colors` | `string[]` | Available color palette |
| `sceneryNames` | `string[]` | Project scenario names |
| `years` | `number[]` | Year range from project |
| `selectedSceneryIdx` | `number` | Current scenario index |
| `selectedYear` | `string` | Current year |
| `activeNodeIds` | `Set<number>` | Nodes selected for randomization |
| `isSelectedAll` | `boolean` | Select-all checkbox state |
| `isRunning` | `boolean` | Disables run button during execution |
| `editMode` | `boolean` | Shows "Edit Simulation" title + Save button |
| `editSimulationId` | `number \| null` | ID of simulation being edited |
| `constantNodes` | `Array<{id, name, distributionShape}>` | CONSTANT nodes with distributions |
| `updateIsPending` | `boolean` | Disables save button during mutation |
| `on*` callbacks | `Function` | Change handlers for each field |

Shows an empty state with guidance when no constant nodes have distributions.

### `SimulationResultsPanel`

Alternative results layout (used as a ref-forwarded component). Displays:
- Percentile distribution bar chart via `XlChart` (visx-based)
- Percentile values table
- Past simulations grid with chart image thumbnails

**Props (`SimulationResultsPanelProps`):**

| Prop | Type | Description |
|------|------|-------------|
| `chartData` | `Array<{percentile, value}>` | Percentile chart data |
| `selectedColor` | `string` | Chart bar color |
| `percentiles` | `Record<string, number> \| null` | Raw percentile map |
| `simulations` | `Array<{id, name, steps, color, ...}>` | Past simulation list |
| `editSimulationId` | `number \| null` | Currently active simulation |
| `chartContainerRef` | `RefObject<HTMLDivElement>` | For chart image capture |
| `onLoadSimulation` | `(id: number) => void` | Load a past simulation |
| `onDeleteSimulation` | `(id: number) => void` | Delete a simulation |

### `NodeValuesModal`

Dialog for exploring per-node simulation values. Lets users select any CONSTANT
node and see its individual statistics, distribution histogram, and a sortable
iteration-by-iteration table (capped at 500 visible rows).

**Props (`NodeValuesModalProps`):**

| Prop | Type | Description |
|------|------|-------------|
| `open` | `boolean` | Dialog visibility |
| `onOpenChange` | `(open: boolean) => void` | Toggle handler |
| `csvData` | `Record<string, number>[]` | Per-iteration node values |
| `samples` | `number[]` | Tier-0 result per iteration |
| `selectedColor` | `string` | Chart color |

### `HistogramChart`

Pure SVG histogram rendered directly (no charting library). Accepts raw samples
and computes bins (up to 30) with quartile overlay lines (Q1, Median, Q3).

**Props (`HistogramChartProps`):**

| Prop | Type | Description |
|------|------|-------------|
| `samples` | `number[]` | Raw simulation sample values |
| `color` | `string` | Bar fill color |
| `width` | `number` | SVG width (from `ParentSize`) |
| `height` | `number` | SVG height (from `ParentSize`) |

### `ShapeModal`

Step 1 of the distribution picker flow. Displays a responsive grid of 12
distribution types (Normal, Uniform, Triangular, etc.) with SVG miniature
icons and short descriptions. User selects one and clicks "Next".

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `open` | `boolean` | Dialog visibility |
| `onOpenChange` | `(open: boolean) => void` | Toggle handler |
| `currentShapeName` | `string \| undefined` | Pre-selected distribution |
| `onSelectShape` | `(shapeName: string) => void` | Called on "Next" |
| `onBack` | `() => void` | Called on "Prev" |

### `SimulationShapeModal`

Step 2 of the distribution picker flow. Shows a live chart preview of the
selected distribution alongside editable parameter inputs. Parameters vary
per distribution type (e.g., mean/stDev for Normal, min/max for Uniform).
Chart re-renders on every parameter change via an incrementing `chartKey`.

**Props:**

| Prop | Type | Description |
|------|------|-------------|
| `open` | `boolean` | Dialog visibility |
| `onOpenChange` | `(open: boolean) => void` | Toggle handler |
| `distributionName` | `string` | Selected distribution type |
| `distributionShape` | `DistributionShape \| null` | Current parameters |
| `onSave` | `(shape: DistributionShape) => void` | Save parameters |
| `onBack` | `() => void` | Return to shape picker |

## Simulation Flow

```
1. User configures: name, steps, scenario, year, color
2. User selects CONSTANT nodes (those with distributionShape) to randomize
3. User clicks "Run Simulation"
4. page.tsx calls runSimulation() from @ztris/shared (client-side)
   - Receives { samples[], csvData[], percentiles{} }
5. Results render immediately: stats KPIs, histogram, percentile chart + table
6. After 300ms delay, chart image is captured via html-to-image (toPng)
7. Simulation is persisted via tRPC:
   - New: simulation.create then simulation.update (for operationData)
   - Existing: simulation.update with all fields
8. Past simulations appear in a thumbnail grid; clicking one restores all state
```

## Distribution Modal Flow

```
Node form (build page) --> ShapeModal (pick type) --> SimulationShapeModal (edit params)
                                                          |
                                                          v
                                                    onSave(shape) --> stored in node.distributionShape
```

The distribution modals are used from the Build page's node form, not from the
Simulate page directly. They configure which distribution a CONSTANT node uses
when it participates in a simulation.

## SSE Progress Tracking

The system supports server-side simulation via BullMQ with SSE progress updates
at `/api/sse/simulation/[jobId]`. However, the current page.tsx runs simulations
entirely client-side using `runSimulation()` from `@ztris/shared`, so SSE is not
actively used in the default flow. The SSE endpoint exists for future use or for
long-running simulations offloaded to the worker.

## Key Dependencies

| Package | Usage |
|---------|-------|
| `@ztris/shared` | `runSimulation()`, `typedNodes()`, `toProjectData()`, `createLogger()` |
| `@visx/responsive` | `ParentSize` wrapper for responsive charts |
| `@visx/*` (scale, axis, shape) | Used in `distribution-chart.tsx` and `HistogramChart.tsx` |
| `html-to-image` | `toPng()` for capturing chart screenshots |
| `framer-motion` | Animations (fadeUp, stagger, breathing dot) |
| `sonner` | Toast notifications |
| `lucide-react` | Icons throughout the UI |
| `@/visx/core/prebuilt` | `XlChart` component for percentile bar charts |
| `@/lib/ztris-palette` | Color constants for charts and simulation cards |
| `@/components/shared/distribution-chart` | `DistributionShape` type, chart generators, parameter editors |
| `@/components/shared/distribution-icons` | `SHAPES` array and `DistributionIcon` SVG components |

## Data Types

```typescript
// Core simulation result shape (from @ztris/shared)
interface SimulationResult {
  samples: number[];                    // One value per iteration (tier-0 result)
  csvData: Record<string, number>[];    // Per-iteration values for each node
  percentiles: Record<string, number>;  // { "0": val, "10": val, ..., "100": val }
}

// Distribution parameters (from distribution-chart.tsx)
interface DistributionShape {
  name: string;       // "Normal", "Uniforme", "Triangular", etc.
  mean: number;       stDev: number;
  min: number;        max: number;       mode: number;
  rate: number;       lamda: number;
  trials: number;     probability: number;
  form: number;       scale: number;
  alpha: number;      beta: number;
  success: number;    population: number;
  type: string;       // "static"
}
```
