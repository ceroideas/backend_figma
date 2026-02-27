# Scenery Components

Components for scenario (scenery) management in Ztris V2. "Scenery" is the domain term
for a named set of year-by-year numeric projections attached to a single node.  The main
entry point is the **Unite Modal**, a full-screen dialog that lets users create, edit,
compare, and lock scenarios per node.  Supporting components handle chart rendering,
control bars, forms, the dynamic year formula popover, growth controls, and a standalone
table used on the scenario page.

## File Overview

| File | Component | Purpose |
|------|-----------|---------|
| `unite-modal.tsx` | `UniteModal` | Orchestrator dialog -- wires state, queries, and mutations together |
| `unite-controls.tsx` | `UniteControls` | Header bar: node name, scenario dropdown, "+ new" button |
| `unite-scenery-form.tsx` | `UniteSceneryForm` | Year value grid + name input + lock checkbox (create and edit modes) |
| `unite-chart.tsx` | `UniteChart` | Interactive area/line chart with draggable data points (visx) |
| `growth-controls.tsx` | `GrowthControls` | Default growth percentage input + "Apply" button |
| `dynamic-year-formula-popover.tsx` | `DynamicYearFormulaPopover` | Formula builder UI for per-year dynamic calculations |
| `scenery-table.tsx` | `SceneryTable` | Read/write table of scenery values per year (used on the scenario page) |

---

## Props Interfaces

### UniteModal (unite-modal.tsx)

```ts
interface Props {
  open: boolean;                          // Dialog visibility
  onOpenChange: (open: boolean) => void;  // Close callback
  nodeId: number;                         // Node whose sceneries are managed
  projectId: number;                      // Owning project (for cache invalidation)
  defaultYear: number;                    // Base year (years <= this are not formula-editable)
  onRefresh?: () => void;                 // Called on close to refresh upstream data
}
```

### UniteControls (unite-controls.tsx)

```ts
interface UniteControlsProps {
  nodeName: string;                       // Displayed in the header
  sceneries: SceneryOption[];             // Array of { id?, name } for the dropdown
  selectedEscenary: string;               // "#" = none, otherwise stringified index
  showForm: boolean;                      // Disables dropdown when create form is open
  onSelectChange: (value: string) => void;
  onToggleCreateForm: () => void;
}
```

### UniteSceneryForm (unite-scenery-form.tsx)

```ts
interface UniteSceneryFormProps {
  mode: "create" | "edit";                // Controls layout and which inputs appear
  yearKeys: string[];                     // Sorted year strings
  modelName: string;
  modelYears: Record<string, number>;     // Year -> value map
  modelLocked: boolean;                   // When true, inputs are disabled
  defaultYear: number;                    // Base year boundary
  onNameChange: (name: string) => void;
  onYearValueChange: (year: string, value: string) => void;
  onTogglePopover?: (year: string) => void;   // Edit mode only -- opens dynamic formula
  onLockedChange: () => void;
  onCreateScenery?: () => void;           // Create mode only
}
```

### UniteChart (unite-chart.tsx)

```ts
interface UniteChartProps {
  yearKeys: string[];                     // X-axis domain
  modelYears: Record<string, number>;     // Data points (year -> value)
  chartKey: number;                       // Incremented to force re-render
  isLocked: boolean;                      // Disables drag interaction
  onYearValueChange: (year: string, value: string) => void;  // Called during drag
}
```

### GrowthControls (growth-controls.tsx)

```ts
interface GrowthControlsProps {
  percentageGrowth: number;               // Current growth percentage value
  onPercentageChange: (value: number) => void;
  onApplyGrowth: () => void;              // Applies compounding growth to all future years
}
```

### DynamicYearFormulaPopover (dynamic-year-formula-popover.tsx)

```ts
interface DynamicYearFormulaPopoverProps {
  variables: Array<{ name: string; id: number }>;  // Available formula variables
  calculos: CalcItem[];                             // Current formula tokens (display)
  showCustomInput: boolean;
  customValue: string;
  onSetShowCustomInput: (show: boolean) => void;
  onSetCustomValue: (value: string) => void;
  onAddVariable: (variable: { id: number; name: string }) => void;
  onAddCalculo: (operator: string) => void;
  onAddCustom: () => void;
  onRemoveItem: (index: number) => void;
  isInFormula: (id: number | string) => boolean;
}
```

### SceneryTable (scenery-table.tsx)

```ts
interface Props {
  node: {
    id: number; name: string; type: string; unit: string | null;
    sceneries: Array<{ id: number; name: string; years: unknown; dynamicYears: unknown }>;
  };
  project: { id: number; yearFrom: number; yearTo: number };
  sceneryNames: string[];
  years: number[];
}
```

---

## Unite Modal Architecture

The **UniteModal** is the central orchestrator. It owns all local state and composes every
other scenery component. Its lifecycle:

1. **Open** -- fetches the node via `trpc.node.getById`, populates scenery list.
2. **Select a scenario** -- loads that scenario's year values into `modelYears` state,
   auto-saves the _previously_ selected scenario before switching.
3. **Edit** -- user modifies year inputs (with `%` auto-conversion: `50%` becomes `0.5`),
   drags chart points, toggles lock, or applies default growth.
4. **Dynamic year formulas** -- clicking a year label (only for years after `defaultYear`)
   opens an inline formula builder panel where the user composes expressions from
   predefined variables (`Default growth node`, `Default growth model`,
   `Default year value`, previous year value) and arithmetic operators (`+`, `-`, `*`,
   `/`, `(`, `)`).  The formula is stored in the scenery's `dynamicYears` JSON field.
5. **Create** -- the `+` button in `UniteControls` toggles a create form. Year inputs
   are pre-filled with the node's `unit` value. On submit, `trpc.scenery.create` is called.
6. **Close** -- the currently selected scenario is persisted via `trpc.scenery.update`
   (years + dynamicYears), the node's `defaultGrowthPercentage` is saved via
   `trpc.node.update`, and the `onRefresh` callback invalidates upstream caches.

State that resets on close: selected scenario, form visibility, model name/years/lock,
formula builder tokens.

---

## Chart Rendering (UniteChart)

Built with **visx** (D3 wrappers for React):

- **Scales** -- `scalePoint` for the X axis (year strings), `scaleLinear` for Y (0 to
  120% of max value, minimum 100).
- **Visuals** -- `AreaClosed` (teal fill at 20% opacity), `LinePath` (solid teal line),
  and draggable `circle` elements at each data point.  Uses `curveMonotoneX` for smooth
  interpolation.
- **Drag interaction** -- `onMouseDown` on a circle captures the point index; `onMouseMove`
  on the SVG converts client coordinates to data space via `SVGPoint.matrixTransform` and
  `yScale.invert`, then calls `onYearValueChange` with the rounded value; `onMouseUp`
  releases.  Drag is disabled when `isLocked` is true.
- **Responsive** -- wrapped in `ParentSize` from `@visx/responsive` so it fills its
  container.  The `chartKey` prop is used as a React key to force re-mount when data
  changes externally.
- **Formatting** -- Y-axis tick labels use `de-DE` locale (German number formatting).
- **Colors** -- sourced from `@/lib/ztris-palette` (`ztris.chart.bar` and
  `ztris.chart.barLight`).

---

## Growth Controls

A compact inline control strip. The user enters a percentage (e.g., `5` for 5%). When
"Apply" is clicked, the parent component (`UniteModal`) applies **compound growth**
starting from `defaultYear`:

```
for each year > defaultYear:
  value[year] = value[year - 1] * (1 + percentage / 100)
```

The growth percentage is also persisted on the node record as `defaultGrowthPercentage`.

---

## Dynamic Year Formula Popover

Opened by clicking a year label in the scenery form (only for years after `defaultYear`).
The popover presents three sections:

1. **Variables** -- predefined placeholders (`Default growth node`, `Default growth model`,
   `Default year value`, and optionally the previous year's value).  Each variable maps to
   a numeric ID that the formula engine resolves at evaluation time.
2. **Operators** -- `+`, `-`, `*`, `/`, `(`, `)` plus a "custom" input for literal numeric
   values (with `%` auto-conversion).  Operator icons come from `lucide-react`; labels
   come from `OPERATOR_LABELS` in `@ztris/shared`.
3. **Calculation preview** -- the composed formula displayed as a sequence of removable
   chips.  Clicking a chip removes it from both the display array (`calculos: CalcItem[]`)
   and the raw token array (`sendOperations: (number | string)[]`).  Consecutive
   non-parenthesis operators are rejected with a toast error.

The formula is stored per-scenery per-year in the `dynamicYears` JSON field as:
```ts
{ year: number, formula: [{ formula: (number | string)[], showFormula?: CalcItem[] }] }
```

---

## Component Composition

```
Build Page (project/[id]/build/page.tsx)
  |
  +-- NodeFormDialog
  |     |-- constant-value-editor.tsx ("View all years" link)
  |     \-- onOpenUnite callback ------+
  |                                    |
  +-- UniteModal  <--------------------+
        |
        +-- UniteControls          (header: node name + scenario dropdown + add button)
        |
        +-- [inline create form]   (name, year inputs, lock, create button)
        |   -- or --
        +-- [inline edit form]     (name, year inputs, lock, dynamic formula trigger)
        |     |
        |     \-- [inline formula builder panel]  (variables, operators, calculation)
        |
        +-- UniteChart             (interactive area chart with draggable points)
        |
        \-- [inline growth controls]  (percentage input + apply button)
```

Note: `UniteSceneryForm`, `GrowthControls`, and `DynamicYearFormulaPopover` are extracted
as standalone components but the `UniteModal` currently inlines equivalent markup directly.
The extracted components are available for future refactoring or reuse elsewhere.

`SceneryTable` is independent -- it is used on the **scenario page**
(`project/[id]/scenario/page.tsx`), not inside the unite modal.

---

## Integration with Build Page and Node Form

1. The **build page** (`project/[id]/build/page.tsx`) renders both `NodeFormDialog` and
   `UniteModal`.  It tracks `showUniteModal` and `uniteNodeId` in local state.
2. When the user clicks "View all years" inside `NodeFormDialog` (via the
   `constant-value-editor`), the node form calls `onOpenUnite(nodeId, sceneryId)`.
3. The build page's `handleOpenUnite` sets `uniteNodeId`, opens the unite modal, and
   closes the node form dialog.
4. When the unite modal closes, the build page **re-opens the node form** and invalidates
   `project.getById` so the node form reflects any scenery changes made in the modal.

This two-modal handoff ensures the user can seamlessly switch between the compact
single-year view (node form) and the full multi-year scenario editor (unite modal)
without losing context.

---

## Dependencies

| Dependency | Used By | Purpose |
|------------|---------|---------|
| `@visx/scale`, `@visx/axis`, `@visx/grid`, `@visx/shape`, `@visx/curve`, `@visx/responsive` | `UniteChart` | SVG chart rendering and layout |
| `@ztris/shared` (`OPERATOR_LABELS`, `CalcItem`) | `UniteModal`, `DynamicYearFormulaPopover` | Operator definitions and formula token types |
| `lucide-react` | Multiple | Icons (Plus, Minus, X, Divide, Equal, Database, Info) |
| `sonner` (toast) | `UniteModal` | User feedback for validation errors and success |
| `@/lib/trpc-client` | `UniteModal`, `SceneryTable` | tRPC hooks for server communication |
| `@/lib/ztris-palette` | `UniteChart` | Centralized color tokens |
| `@/components/ui/*` | Multiple | Shared UI primitives (Dialog, Button, Input, Label) |

### tRPC Endpoints Used

- `node.getById` -- fetch node data including sceneries
- `node.update` -- persist `defaultGrowthPercentage`
- `scenery.update` -- save year values, dynamic years, and lock status
- `scenery.create` -- create a new scenario for a node
- `project.getById` (invalidation) -- refresh upstream project cache after mutations
