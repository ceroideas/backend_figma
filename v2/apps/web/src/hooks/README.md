# hooks/

Custom React hooks that encapsulate business logic for the Ztris V2 dashboard pages. Each hook extracts complex state management, tRPC mutations, and derived computations out of page components.

All hooks are client-only (`"use client"` directive).

---

## Table of Contents

1. [useUniteModal](#useunitemodal)
2. [useThumbnailCapture](#usethumbnailcapture)
3. [useNodeForm](#usenodeform)
4. [useTreeLayout](#usetreelayout)
5. [useSimulation](#usesimulation)
6. [useScenarioAnalysis](#usescenarioanalysis)
7. [useImpactAnalysis (3 hooks)](#useimpactanalysis)

---

## useUniteModal

**File:** `use-unite-modal.ts`

### Purpose

Manages all state and logic for the Unite (scenery/scenario) modal, which allows users to create, edit, and configure scenery data for a specific node. Handles year-by-year value editing, percentage growth application, dynamic year formulas, and scenery CRUD operations.

### Signature

```ts
function useUniteModal(params: UseUniteModalParams): UseUniteModalReturn
```

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `open` | `boolean` | Whether the modal is currently open |
| `nodeId` | `number` | ID of the node whose sceneries are being managed |
| `projectId` | `number` | ID of the parent project |
| `defaultYear` | `number` | The project's default/base year |
| `onOpenChange` | `(open: boolean) => void` | Callback to toggle modal visibility |
| `onRefresh` | `() => void` (optional) | Called after the modal closes to refresh parent data |

### Return Value

Returns an object containing:

**State:** `loading`, `nodeName`, `sceneries`, `selectedEscenary`, `showForm`, `modelName`, `setModelName`, `modelYears`, `modelLocked`, `setModelLocked`, `percentageGrowth`, `setPercentageGrowth`, `chartKey`, `showMenuOperation`, `calculos`, `sendOperations`, `showCustomInput`, `setShowCustomInput`, `customValue`, `setCustomValue`, `variables`, `yearKeys`, `isLocked`

**Handlers:** `handleSelectChange`, `handleYearValueChange`, `handleTogglePopover`, `addVariable`, `addCalculo`, `addCustom`, `removeCalculoItem`, `isInFormula`, `handleCreateScenery`, `handleToggleCreateForm`, `handleChangeLocked`, `handleApplyGrowth`, `handleClose`

### Usage Example

```tsx
const unite = useUniteModal({
  open: isUniteOpen,
  nodeId: selectedNodeId,
  projectId: project.id,
  defaultYear: project.defaultYear,
  onOpenChange: setIsUniteOpen,
  onRefresh: () => utils.project.getById.invalidate({ id: project.id }),
});

// In JSX:
<select value={unite.selectedEscenary} onChange={(e) => unite.handleSelectChange(e.target.value)}>
  {unite.sceneries.map((s, i) => <option key={i} value={String(i)}>{s.name}</option>)}
</select>
```

### Consuming Pages

- Intended for `UniteModal` component (`src/components/scenery/unite-modal.tsx`), rendered from the Build page (`project/[id]/build/page.tsx`).

### Key Implementation Details

- Fetches node data via `trpc.node.getById` (enabled only when `open && !!nodeId`).
- On scenery selection change, auto-saves the previously selected scenery before switching.
- `handleApplyGrowth` applies compound percentage growth starting from the default year value forward through all subsequent years.
- Dynamic year formulas are managed via `calculos` (display tokens of type `CalcItem[]`) and `sendOperations` (raw formula token array `(number | string)[]`). These two arrays are kept in sync.
- Percentage values entered with `%` suffix are automatically converted to decimals (e.g., `"50%"` becomes `0.5`).
- On close (`handleClose`), persists the current scenery data and the node's `defaultGrowthPercentage` via mutations.
- Resets all internal state when `open` transitions to `false`.

---

## useThumbnailCapture

**File:** `use-thumbnail-capture.ts`

### Purpose

Captures a PNG thumbnail of a DOM element (the React Flow canvas) and applies a 270-degree rotation before returning it as a data URL. The capture is automatically triggered when the component unmounts.

### Signature

```ts
function useThumbnailCapture(params: UseThumbnailCaptureParams): {
  captureRef: React.RefObject<HTMLDivElement>;
  captureThumb: () => Promise<void>;
}
```

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `onSaveThumb` | `(dataUrl: string) => void` | Callback receiving the captured PNG data URL |

### Return Value

| Field | Type | Description |
|-------|------|-------------|
| `captureRef` | `RefObject<HTMLDivElement>` | Ref to attach to the DOM element to capture |
| `captureThumb` | `() => Promise<void>` | Manually trigger a capture |

### Usage Example

```tsx
const { captureRef, captureThumb } = useThumbnailCapture({
  onSaveThumb: (dataUrl) => updateProject.mutate({ id: projectId, thumbnail: dataUrl }),
});

return <div ref={captureRef}><ReactFlow ... /></div>;
```

### Consuming Pages

- Intended for `BuildCanvas` component (`project/[id]/build/BuildCanvas.tsx`), which renders the React Flow node tree.

### Key Implementation Details

- Uses `html-to-image` (`toPng`) to rasterize the target DOM element with `quality: 0.7` and a `#f8fafc` background.
- The captured image is drawn onto a canvas rotated 270 degrees (`3 * PI / 2` radians). The output canvas dimensions are transposed (width/height swapped) to accommodate the rotation. This matches the V1 thumbnail orientation.
- If canvas 2D context creation fails, the unrotated PNG is returned as a fallback.
- The cleanup function in `useEffect` calls `captureThumb()` on unmount, ensuring a thumbnail is always saved when the user leaves the build page.

---

## useNodeForm

**File:** `use-node-form.ts`

### Purpose

Encapsulates all state and logic for the node create/edit dialog. Manages CONSTANT vs VARIABLE type toggling, formula builder state, distribution shape configuration, scenery year values, and CRUD operations (create, update, delete).

### Signature

```ts
function useNodeForm(params: UseNodeFormParams): UseNodeFormReturn
```

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `open` | `boolean` | Whether the dialog is visible |
| `projectId` | `number` | Parent project ID |
| `parentNodeId` | `number \| null` | Parent node ID (null for root) |
| `editNode` | `object \| null \| undefined` | Existing node data when editing; null/undefined for create mode |
| `project` | `object` | Project data including `yearFrom`, `yearTo`, `defaultYear`, `sceneryNames`, `nodes` |
| `selectedScenery` | `number` | Index of the currently active scenery |
| `onOpenChange` | `(open: boolean) => void` | Toggle dialog visibility |
| `onOpenUnite` | `(nodeId: number, sceneryId: number) => void` (optional) | Open the Unite modal for this node |

### Return Value

Returns an object containing:

**State:** `isEditing`, `constante` (boolean -- true for CONSTANT), `variableName`, `setVariableName`, `variableDescription`, `setVariableDescription`, `variableUnidad` (unit/default-year value), `loading`, `calculos`, `sendOperations`, `distShape`, `setDistShape`, `showDeleteConfirm`, `showTypeChangeWarning`, `sceneryId`, `chartKey`, `defaultYear`, `availableVariables`, `formulaPreview`, `isPending`

**Handlers:** `toggleSwitch`, `confirmTypeChange`, `cancelTypeChange`, `handleUnitChange`, `updateDistParam`, `handleSubmit`, `handleDelete`, `confirmDelete`, `setShowDeleteConfirm`, `handleOpenUnite`, `addVariable`, `addCalculo`, `removeCalculoItem`, `reorderCalculo`, `onAddCustom`, `deleteNodeMut`, `incrementChartKey`

### Usage Example

```tsx
const form = useNodeForm({
  open: dialogOpen,
  projectId: project.id,
  parentNodeId: selectedParentId,
  editNode: nodeToEdit,
  project,
  selectedScenery: activeSceneryIndex,
  onOpenChange: setDialogOpen,
  onOpenUnite: handleOpenUnite,
});

// Toggle between CONSTANT and VARIABLE:
<Switch checked={form.constante} onCheckedChange={(v) => form.toggleSwitch(v)} />

// Submit the form:
<Button onClick={form.handleSubmit} disabled={form.isPending}>Save</Button>
```

### Consuming Pages

- Intended for `NodeFormDialog` component (`src/components/node/node-form-dialog.tsx`), rendered from the Build page.

### Key Implementation Details

- **Type change warning:** When editing an existing node and switching between CONSTANT and VARIABLE, a confirmation dialog is shown (`showTypeChangeWarning`) before the change is applied.
- **Formula reconstruction:** When opening an edit dialog, the hook reconstructs the display-friendly `calculos` array from either `newFormula` (preferred, stores `CalcItem[]`) or the raw `formula` token array by looking up node names from `project.nodes`.
- **Formula preview:** A `useMemo` computes a live numeric preview of the formula result by substituting each node ID with its scenery value for the default year, then calling `evaluateExpression` from `@ztris/shared`.
- **Distribution shape:** Manages all 15+ distribution parameters (mean, stDev, min, max, mode, rate, lambda, trials, probability, form, scale, alpha, beta, success, population). Percentage values with `%` suffix are auto-converted.
- **Scenery sync:** On submit, if editing a CONSTANT node, the scenery's default-year value is updated alongside the node mutation.
- `availableVariables` filters out the current node being edited to prevent self-referencing formulas.
- `reorderCalculo` supports drag-and-drop reordering of formula tokens.

---

## useTreeLayout

**File:** `use-tree-layout.ts`

### Purpose

Computes React Flow node positions and edge definitions from a flat array of project nodes. Produces a hierarchical tree layout where tiers map to X positions and subtrees are laid out vertically with centered parent positioning.

### Signature

```ts
function useTreeLayout(params: UseTreeLayoutParams): {
  flowNodes: FlowNode[];
  flowEdges: Edge[];
}
```

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `projectNodes` | `ProjectNode[]` | All nodes in the project |
| `hiddenNodes` | `Set<number>` | Set of node IDs currently hidden by the user |
| `selectedNodeId` | `number \| null` | Currently selected node (highlighted in the tree) |
| `constantColor` | `string` | Color applied to CONSTANT-type nodes |
| `selectedScenery` | `number` | Active scenery index |
| `currentYear` | `number` | Currently displayed year |
| `calculatedMap` | `Map<number, ...>` | Precomputed VARIABLE node values |
| `getNodeValue` | `(node: ProjectNode) => number` | Function to resolve a node's display value |
| `onSelectNode` | `(id: number) => void` | Callback when a node is clicked |
| `onAddChild` | `(parentId: number) => void` | Callback to add a child node |
| `onEditNode` | `(id: number) => void` | Callback to open edit dialog |
| `onHideNode` | `(id: number) => void` | Callback to hide a node |
| `onShowNode` | `(id: number) => void` | Callback to show a hidden node |

### Return Value

| Field | Type | Description |
|-------|------|-------------|
| `flowNodes` | `FlowNode[]` | React Flow node array with computed positions and data payloads |
| `flowEdges` | `Edge[]` | React Flow edge array connecting parent-to-child |

### Usage Example

```tsx
const { flowNodes, flowEdges } = useTreeLayout({
  projectNodes: project.nodes,
  hiddenNodes,
  selectedNodeId,
  constantColor: "#3b82f6",
  selectedScenery,
  currentYear,
  calculatedMap,
  getNodeValue,
  onSelectNode: setSelectedNodeId,
  onAddChild: handleAddChild,
  onEditNode: handleEditNode,
  onHideNode: handleHideNode,
  onShowNode: handleShowNode,
});

return <ReactFlow nodes={flowNodes} edges={flowEdges} nodeTypes={{ financial: FinancialNode }} />;
```

### Consuming Pages

- Intended for `BuildCanvas` component (`project/[id]/build/BuildCanvas.tsx`).

### Key Implementation Details

- The entire computation is wrapped in a single `useMemo` that depends on `projectNodes`, `selectedScenery`, `currentYear`, `selectedNodeId`, `hiddenNodes`, `constantColor`, and `calculatedMap`.
- **Layout algorithm:** Recursive subtree layout. Each tier maps to an X offset (`tier * 280px`). Nodes within a tier are spaced vertically with `NODE_GAP = 100px`. Parent nodes are centered vertically between their first and last child.
- Hidden nodes (in the `hiddenNodes` set) are excluded from the layout entirely, but a `hiddenChildCount` is computed for each visible node so the UI can show a badge.
- Nodes use `sourcePosition: Right` and `targetPosition: Left` for left-to-right tree flow.
- Each node's `data` payload includes all the callbacks (`onSelect`, `onAddChild`, `onEdit`, `onHide`, `onShow`) so the `FinancialNode` custom component can trigger actions.
- Edges use the `smoothstep` type with the `ztris.chart.edge` color from the palette.

---

## useSimulation

**File:** `use-simulation.ts`

### Purpose

Manages the full simulation workflow: configuring simulation parameters, selecting active nodes, running Monte Carlo simulations (client-side via `@ztris/shared`), persisting results, capturing chart images, and loading/editing/deleting saved simulations.

### Signature

```ts
function useSimulation(params: UseSimulationParams): UseSimulationReturn
```

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `projectId` | `number` | The project to simulate |

### Return Value

Returns an object containing:

**State:** `name`, `setName`, `description`, `setDescription`, `steps`, `setSteps`, `selectedColor`, `setSelectedColor`, `activeNodeIds` (Set), `isRunning`, `isSelectedAll`, `editMode`, `editSimulationId`, `results`, `deleteId`, `setDeleteId`, `chartImage`, `chartContainerRef`, `project`, `simulations`, `constantNodes`, `chartData`, `updateSimulation`, `deleteSimulation`

**Handlers:** `toggleNode`, `selectAll`, `resetForm`, `handleSaveOnly`, `handleRun`, `loadSimulation`, `handleDeleteSimulation`

### Exports

Also exports `COLORS: string[]` -- the simulation color palette from `ztris.simulationColors`.

### Usage Example

```tsx
const sim = useSimulation({ projectId: project.id });

// Node selection:
{sim.constantNodes.map((node) => (
  <Checkbox
    key={node.id}
    checked={sim.activeNodeIds.has(node.id)}
    onCheckedChange={() => sim.toggleNode(node.id)}
  />
))}

// Run simulation:
<Button onClick={sim.handleRun} disabled={sim.isRunning}>
  {sim.isRunning ? "Running..." : "Run"}
</Button>

// Display results chart:
<div ref={sim.chartContainerRef}>
  <BarChart data={sim.chartData} />
</div>
```

### Consuming Pages

- Intended for the Simulate page (`project/[id]/simulate/page.tsx`) and its sub-components (`SimulationConfigPanel`, `SimulationResultsPanel`).

### Key Implementation Details

- **Client-side simulation:** Calls `runSimulation()` from `@ztris/shared` with typed node data from `typedNodes()` and project data from `toProjectData()`. Does NOT use the BullMQ worker; runs entirely in the browser.
- **Auto-select:** On first load, automatically selects and loads the first saved simulation via `useEffect` with an `autoSelectDone` guard.
- **Chart capture:** After a simulation run completes, waits 300ms (for chart rendering) then captures the chart container as PNG via `html-to-image`. The image is persisted with the simulation record.
- **Percentile reconstruction:** When loading a saved simulation, the `operationData` (stored as a flat number array) is mapped back to percentile labels `[0, 10, 20, ..., 100]`.
- `constantNodes` filters the project's nodes to only `type === "CONSTANT"` nodes that have `distributionShape` defined.
- `chartData` derives from `results.percentiles`, formatted as `{ percentile: "X%", value: N }[]` for Recharts.
- Supports both creating new simulations and updating existing ones (tracked via `editSimulationId`).

---

## useScenarioAnalysis

**File:** `use-scenario-analysis.ts`

### Purpose

Manages the scenario analysis page where users select two CONSTANT nodes and visualize a 5x5 sensitivity grid showing how the tier-0 (root) value changes as each node's value varies by a configurable percentage.

### Signature

```ts
function useScenarioAnalysis(params: UseScenarioAnalysisParams): UseScenarioAnalysisReturn
```

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `projectId` | `number` | The project to analyze |

### Return Value

Returns an object containing:

**State:** `project`, `sceneryNames`, `inputNodes`, `grid`, `growthPct`, `setGrowthPct`, `selectedNodes`, `toggleNode`, `selectedScenery`, `setSelectedScenery`, `scenarioName`, `setScenarioName`, `showPreview`, `setShowPreview`, `nodeValues`, `updateNodeValue`, `isSaving`, `showConstantsModal`, `setShowConstantsModal`, `constantsSearch`, `setConstantsSearch`

**Handlers:** `getBaseValue`, `handleSaveScenario`

### Usage Example

```tsx
const scenario = useScenarioAnalysis({ projectId: project.id });

// Node selection (max 2):
{scenario.inputNodes.map((node) => (
  <Button
    key={node.id}
    variant={scenario.selectedNodes.includes(node.id) ? "default" : "outline"}
    onClick={() => scenario.toggleNode(node.id)}
  >
    {node.name}
  </Button>
))}

// Render 5x5 grid:
{scenario.grid && scenario.grid.results.map((row, i) => (
  <tr key={i}>
    {row.map((val, j) => <td key={j}>{val.toFixed(2)}</td>)}
  </tr>
))}
```

### Consuming Pages

- Intended for the Scenario page (`project/[id]/scenario/page.tsx`) and its sub-components (`SensitivityGrid`, `ConstantsModal`).

### Key Implementation Details

- **Node selection:** `toggleNode` enforces a maximum of 2 selected nodes. When a third is selected, the first is dropped (sliding window).
- **Grid computation:** A `useMemo` builds a 5x5 matrix. For each cell, the tier-0 formula is evaluated by substituting the two selected nodes' values with their respective variations while all other nodes use their base scenery values. Variations are computed as `baseValue * (1 + growthPct * i)` for `i` in `[-2, -1, 0, 1, 2]`.
- `evaluateExpression` from `@ztris/shared` evaluates the formula string at each grid cell.
- `inputNodes` filters to non-hidden CONSTANT nodes only.
- **Save scenario:** `handleSaveScenario` creates new sceneries (via `trpc.scenery.createNoPropagation`) for all selected nodes using their current custom values, applied uniformly across all project years. After saving, navigates back to the build page.
- `getBaseValue` resolves a node's value for the currently selected scenery and the project's default year.

---

## useImpactAnalysis

**File:** `use-impact-analysis.ts`

This file exports three hooks and two type interfaces.

### Exported Types

```ts
interface Tier0YearValue {
  year: number;
  value: number;
}

interface SceneryOverviewData {
  sceneryName: string;
  sceneryIndex: number;
  years: Tier0YearValue[];
}
```

---

### useScenarioOverview

#### Purpose

Computes the tier-0 (root) node value across all years for every scenery. Used to render an overview line/bar chart on the inspect page.

#### Signature

```ts
function useScenarioOverview(params: { projectId: number }): {
  project: any;
  overviewData: SceneryOverviewData[];
  tier0Name: string;
}
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `projectId` | `number` | The project to analyze |

#### Return Value

| Field | Type | Description |
|-------|------|-------------|
| `project` | `any` | Raw project data from tRPC |
| `overviewData` | `SceneryOverviewData[]` | Tier-0 values per scenery per year |
| `tier0Name` | `string` | Display name for the tier-0 node (uses description, falls back to name, then "Total") |

#### Consuming Pages

- Inspect page (`project/[id]/inspect/page.tsx`)
- `Tier0OverviewChart` component
- `ScenarioCard` component (uses the `Tier0YearValue` type)

#### Key Implementation Details

- Uses `buildNodeMap`, `typedNodes`, `toProjectData`, and `getNodeValue` from `@ztris/shared` to compute VARIABLE node values recursively through the formula tree.
- Iterates over all scenery names and all years in the project, evaluating the tier-0 value for each combination.

---

### useCompareAnalysis

#### Purpose

Performs cross-scenario impact analysis: compares the tier-0 value between two different scenery/year pairs and decomposes the difference into per-child-node impacts. Also builds waterfall chart data.

#### Signature

```ts
function useCompareAnalysis(params: UseCompareAnalysisParams): UseCompareAnalysisReturn
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `projectId` | `number` | The project to analyze |
| `sceneryA` | `number` | Index of the first scenery |
| `yearA` | `string` | Year string for the first comparison point |
| `sceneryB` | `number` | Index of the second scenery |
| `yearB` | `string` | Year string for the second comparison point |

#### Return Value

Returns: `project`, `impacts` (NodeImpact[]), `tier0Value`, `tier0Value2`, `sceneryNameA`, `sceneryNameB`, `tier0Name`, `waterfallData`, `modalItems`, `showInfoModal`, `setShowInfoModal`, `selectedNodeIds`, `setSelectedNodeIds`

#### Consuming Pages

- Compare sub-page (`project/[id]/inspect/compare/page.tsx`)

#### Key Implementation Details

- Classifies the tier-0 formula using `classifyFormulaOperators` to determine whether it is purely multiplicative, purely divisive, or mixed.
- For `"multiply"` formulas, uses `calculateMultiplyImpacts` (ratio decomposition).
- For `"divide"` formulas, uses `calculateDivideImpacts` (specialized division handling).
- For `"mixed"` formulas, falls back to one-at-a-time substitution: for each child, computes `calculateTier0WithOverride(tier0, nodeId, newValue, ...)` and takes the difference from the base tier-0 value.
- Impacts are sorted by absolute value (descending).
- `waterfallData` produces `{ labels, values, measures }` formatted for Plotly waterfall charts. If the sum of individual impacts does not equal the total difference, an "Other" residual bar is inserted.
- `selectedNodeIds` allows filtering which child nodes are included in the analysis (null means all).
- `modalItems` provides toggle data for the information modal.

---

### useImpactAnalysis

#### Purpose

Performs same-scenery, cross-year impact analysis. Compares the tier-0 value between two selected years within the same scenery and decomposes the change into per-child-node contributions. Also computes tier-0 values across all years for an overview chart.

#### Signature

```ts
function useImpactAnalysis(params: { projectId: number }): UseImpactAnalysisReturn
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `projectId` | `number` | The project to analyze |

#### Return Value

**State:** `selectedYears`, `selectedScenery`, `setSelectedScenery`, `hoveredBar`, `setHoveredBar`, `showInfoModal`, `setShowInfoModal`, `selectedNodeIds`, `setSelectedNodeIds`, `project`

**Derived:** `impacts` (NodeImpact[]), `tier0Value`, `tier0Value2`, `tier0AllYears` (Tier0YearValue[]), `childNodes`, `modalItems`, `waterfallData`

**Handlers:** `toggleYear`, `calculateBarHeight`

#### Consuming Pages

- Listed as a legacy/backwards-compatibility hook. The inspect page currently uses `useScenarioOverview` and the compare page uses `useCompareAnalysis`.

#### Key Implementation Details

- **Year selection:** `toggleYear` enforces max 2 years. Auto-selects the first and last project years on initial load.
- `tier0AllYears` computes the tier-0 value across every year for the selected scenery (for the overview chart).
- Impact calculation logic mirrors `useCompareAnalysis` but operates within a single scenery across two years rather than across two sceneries.
- `calculateBarHeight` normalizes impact values to a max bar height of 160px, with a minimum of 7px.
- The waterfall data format is identical to `useCompareAnalysis`.

---

## Shared Patterns Across Hooks

- **Formula engine integration:** `useNodeForm`, `useScenarioAnalysis`, and all three impact hooks use `evaluateExpression`, `buildNodeMap`, and related functions from `@ztris/shared`.
- **CalcItem duality:** The formula builder hooks (`useNodeForm`, `useUniteModal`) maintain two parallel arrays -- `calculos` (display-friendly `CalcItem[]`) and `sendOperations` (raw `(number | string)[]` tokens) -- that must be kept in sync.
- **Percentage auto-conversion:** `useUniteModal`, `useNodeForm`, and `useScenarioAnalysis` all detect `%` suffix in string values and divide by 100 before storing.
- **tRPC cache invalidation:** Most hooks call `utils.project.getById.invalidate({ id: projectId })` after successful mutations to refresh the React Query cache.
- **Chart key pattern:** `useUniteModal`, `useNodeForm`, and others use a `chartKey` counter that is incremented to force chart re-renders after data changes.
