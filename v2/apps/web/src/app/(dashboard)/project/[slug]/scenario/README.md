# Scenario Analysis Page

Sensitivity analysis tool that lets users select two CONSTANT nodes and visualize how varying their values affects the tier-0 (root) VARIABLE node output. Users can adjust values via sliders/inputs, preview a 5x5 sensitivity grid, and save the adjusted values as a new named scenery.

## Files

### `page.tsx` -- Main Page Component

The top-level `"use client"` page. Renders three main sections:

1. **Header** -- Project name, scenery selector dropdown, education button.
2. **Configuration card** (left column) -- Scenario name input, growth % input, node checkbox list (max 2), sliders for selected nodes, "View constants" button, Preview/Save actions.
3. **Sensitivity Grid card** (right 2/3) -- The 5x5 results table (inline, not using the extracted `SensitivityGrid` component).

**State managed directly in page:**
- `growthPct` (number) -- Percentage step for grid variations (default 10).
- `selectedNodes` (number[]) -- Up to 2 selected CONSTANT node IDs.
- `selectedScenery` (number) -- Index into `project.sceneryNames`.
- `scenarioName` (string) -- Name for the new scenario to save.
- `showPreview` (boolean) -- Toggle grid visibility.
- `nodeValues` (Map<number, number>) -- Custom override values per node.
- `isSaving` (boolean) -- Loading state for save.
- `showConstantsModal` / `constantsSearch` -- Constants dialog state.

**tRPC calls:**
- `project.getById` -- Fetches full project with nodes and sceneries.
- `scenery.createNoPropagation` -- Creates scenery records for selected nodes without cascading to variable nodes.

---

### `SensitivityGrid.tsx` -- Extracted Grid Component

Presentational component for the 5x5 sensitivity table with heat-map coloring and staggered row animations via Framer Motion.

```ts
interface SensitivityGridProps {
  grid: GridData | null;       // Computed grid data (node names, variations, results matrix)
  showPreview: boolean;        // Whether to display the grid
  selectedNodeCount: number;   // Number of selected nodes (shows empty state if != 2)
  tier0Name: string | null;    // Name of the root node, displayed as header subtitle
}

interface GridData {
  node0: { name: string; variations: number[] };  // Column axis node
  node1: { name: string; variations: number[] };  // Row axis node
  pctLabels: string[];                             // e.g. ["-20%", "-10%", "+0%", "+10%", "+20%"]
  results: number[][];                             // 5x5 matrix of tier-0 output values
}
```

**Visual features:**
- Center cell (base case) highlighted with `bg-neutral-900 text-white`.
- Heat-map background tinting: green for positive deviation, red for negative, intensity proportional to magnitude.
- Row entrance animations using `staggerContainer()` and `tableRowStagger` from `@/lib/motion`.

---

### `ConstantsModal.tsx` -- Constants Reference Dialog

Read-only modal listing all CONSTANT nodes with their base values for the current scenery/year. Supports text search filtering.

```ts
interface ConstantsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodes: ConstantNode[];                    // { id, name }
  search: string;
  onSearchChange: (search: string) => void;
  getBaseValue: (nodeId: number) => number; // Resolves value from scenery data
}
```

Values displayed in EUR format with `de-DE` locale.

---

### `use-scenario-analysis.ts` (hook at `src/hooks/`)

Custom hook that extracts all scenario page logic into a reusable unit. Contains the same state, selectors, grid computation, and save handler found in `page.tsx`. Returns an object with all state values, setters, and action handlers. This is the refactored version of the logic that `page.tsx` also contains inline.

---

## Shared Scenery Components (`src/components/scenery/`)

These components are used primarily by the **UniteModal** (the per-node scenery editor opened from the Build page), not directly by the Scenario page. Documented here for context since they operate on the same scenery data model.

| Component | Purpose |
|---|---|
| `unite-modal.tsx` | Full-featured dialog for editing a node's sceneries: select/create scenarios, edit year values, build dynamic year formulas, apply growth, drag-to-edit chart. Auto-saves on close. |
| `unite-controls.tsx` | Scenario selector dropdown + "create new" button inside the unite modal header. |
| `unite-scenery-form.tsx` | Reusable form for create/edit mode: name input, year value inputs, lock checkbox, create button. |
| `unite-chart.tsx` | Interactive visx line/area chart with draggable data points. SVG-based, uses `@visx/scale`, `@visx/shape`, and `@visx/axis`. Points can be dragged vertically to change year values. |
| `growth-controls.tsx` | "Default growth" percentage input + Apply button. Compounds year-over-year from the default year forward. |
| `dynamic-year-formula-popover.tsx` | Formula builder UI for dynamic year calculations. Lets users compose expressions from variables and operators (rendered with lucide icons). |
| `scenery-table.tsx` | Simple year-by-year value table for a single node's sceneries. CONSTANT nodes get editable inputs; VARIABLE nodes show read-only values. |

---

## Data Flow

```
project.getById (tRPC)
    |
    v
project.nodes[] ──> filter type=CONSTANT, !hiddenNode ──> inputNodes[]
    |
    v
node.sceneries[] ──> find by sceneryNames[selectedScenery]
    |                     |
    v                     v
scenery.years[defaultYear] = baseValue    formula (tier-0 node)
    |                                          |
    v                                          v
user adjusts via slider/input ──> nodeValues   evaluateExpression() with varied inputs
    |                                          |
    v                                          v
variations = base +/- growthPct%          5x5 results matrix (grid)
    |
    v
Save: scenery.createNoPropagation({ nodeId, name, years })
    |
    v
Redirect to /project/:id/build
```

1. **Load**: `project.getById` returns all nodes with their sceneries.
2. **Select**: User picks a scenery (dropdown) and two CONSTANT nodes (checkboxes).
3. **Adjust**: Sliders/inputs modify `nodeValues` map. Growth % controls variation step size.
4. **Compute**: The `grid` useMemo evaluates the tier-0 node's formula for each cell in the 5x5 matrix, substituting the two selected nodes' varied values while keeping all other node values at their scenery defaults.
5. **Save**: `createNoPropagation` creates new scenery records for the selected nodes with the adjusted values, then navigates back to the Build page.

---

## Dependencies

| Dependency | Usage |
|---|---|
| `@ztris/shared` | `evaluateExpression`, `Formula` type, `CalcItem` type, `OPERATOR_LABELS`, `createLogger` |
| `@/lib/trpc-client` | tRPC React Query hooks |
| `@/lib/motion` | `staggerContainer`, `tableRowStagger` animation variants |
| `@/lib/ztris-palette` | Chart color tokens (unite-chart) |
| `@/lib/utils` | `cn` class name merger |
| `framer-motion` | Row entrance animations (SensitivityGrid) |
| `@visx/*` | Chart scales, axes, shapes, responsive container (unite-chart) |
| `lucide-react` | Icons (Save, Info, Plus, Minus, X, Divide, Equal, Database) |
| `sonner` | Toast notifications |
| `shadcn/ui` | Card, Button, Input, Label, Dialog components |
