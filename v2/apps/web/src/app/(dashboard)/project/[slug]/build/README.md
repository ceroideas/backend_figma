# Build Page

The build page is the primary workspace for constructing and visualizing financial
model trees. Users create hierarchical node structures (CONSTANT and VARIABLE nodes),
arrange them on a React Flow canvas, inspect calculated values in a table, and
export/import project data.

Route: `/project/[id]/build`

## File Overview

| File | Purpose |
|---|---|
| `page.tsx` | Page-level orchestrator. Fetches project data via tRPC, computes calculated values, coordinates all child components and dialogs. |
| `BuildCanvas.tsx` | React Flow canvas that renders the node tree, handles drag/zoom/position persistence, thumbnail capture, and fullscreen mode. |
| `BuildToolbar.tsx` | Top toolbar with back navigation, project name, "New tree" button, JSON import/upload, and a link to the Scenarios page. |
| `VariablesTable.tsx` | Collapsible bottom table displaying every node with its value for the selected year and scenery. Supports search, row selection, hide/show, and CSV export. |
| `BranchVisibilityModal.tsx` | Floating modal listing all nodes with eye/eye-off toggles to show or hide individual branches, filterable by tier. |

## Architecture

```
page.tsx (orchestrator)
  |
  +-- BuildToolbar        (top bar: navigation, import/export)
  |
  +-- BuildCanvas          (React Flow tree visualization)
  |     +-- FinancialNode  (custom node component, from components/node/)
  |     +-- BranchVisibilityModal
  |
  +-- VariablesTable       (bottom collapsible data table)
  |
  +-- NodeFormDialog       (create/edit dialog, from components/node/)
  |     +-- NodeFormFields
  |     +-- FormulaBuilder
  |     +-- AllYearsModal
  |     +-- DistributionGuideModal
  |
  +-- UniteModal           (scenery editor, from components/scenery/)
```

## Data Flow from tRPC

All data originates from a single query:

```ts
const { data: project } = trpc.project.getById.useQuery({ id: projectId });
```

This returns the full project object including `nodes[]` (each with nested
`sceneries[]`), `position` (saved node coordinates), `yearFrom`, `yearTo`,
`defaultYear`, `sceneryNames`, `lineColor`, and `zoom`.

After any mutation (create/update/delete node, save position, import), the query
is invalidated via `utils.project.getById.invalidate()` to trigger a refetch.

### Mutations used

| Mutation | Purpose |
|---|---|
| `project.savePosition` | Persist node positions after drag |
| `project.saveZoom` | Persist viewport zoom level |
| `project.updateThumb` | Save canvas thumbnail (270-degree rotated PNG) |
| `project.import` | Upload a JSON file to replace project data |
| `node.create` | Create a new node (via NodeFormDialog) |
| `node.update` | Update an existing node |
| `node.delete` | Delete a node with cascade |
| `node.setHiddenTable` | Toggle `hiddenTable` flag for rows in VariablesTable |
| `scenery.update` | Save scenery year values from the node form or unite modal |

## React Flow Integration

### Node Types

A single custom node type is registered:

```ts
const nodeTypes = { financial: FinancialNode };
```

`FinancialNode` (`components/node/financial-node.tsx`) renders a 160x52px rounded
card showing the node name and formatted value. Styling varies by type:

- **Root (tier 0)**: Dark background (`#171717`), white text, heavier shadow.
- **CONSTANT**: Tinted background derived from `project.lineColor` (RGB string like `"20,184,166"`), lightened to ~88% towards white.
- **VARIABLE**: White background with neutral border.

Each node exposes invisible `Handle` elements (left target, right source) for edge
routing. A hover toolbar appears above the node with actions: add child, edit,
hide branch, and show hidden children (with count badge).

### Edge Rendering

Edges use the `smoothstep` type with a neutral gray stroke (`#a3a3a3`, 1.5px).
Edges connect parent (source, right side) to child (target, left side). An edge
is only rendered when both the parent and child are visible (not in `hiddenNodes`).

### Layout Algorithm

Nodes are laid out automatically in `BuildCanvas.useMemo`:

1. Visible nodes are grouped by `parentNodeId` into a `childrenOf` map.
2. Tiers are sorted and mapped to X positions spaced 240px apart.
3. A recursive `layoutSubtree` function assigns Y positions bottom-up:
   - Leaf nodes get the current `startY`.
   - Parent nodes are centered between their first and last child.
   - Siblings are separated by a 36px gap (`NODE_GAP`).
4. Multiple root trees are stacked vertically.

If a saved position exists in `project.position`, the layout positions can be
overridden per-node after drag (see Position Persistence below).

### Canvas Controls (bottom-right panel)

- Fit to view (reset viewport to show all nodes)
- Lock/unlock node dragging
- Zoom in / Zoom out
- Fullscreen toggle (native Fullscreen API)
- Collapsible via a chevron button

## Node Form Dialog Flow

The `NodeFormDialog` (from `components/node/`) handles both creation and editing:

### Create Flow
1. User clicks "New tree" in BuildToolbar (creates a root node, `parentNodeId = null`).
2. Or user hovers a node and clicks the "+" button (creates a child, `parentNodeId` set).
3. Dialog opens with empty form. Tier is auto-calculated from parent.
4. User fills name, selects CONSTANT or VARIABLE type:
   - **CONSTANT**: Enter a default-year value, configure distribution shape (11 types), optionally open "All years" modal.
   - **VARIABLE**: Build a formula by adding node references and operators via `FormulaBuilder`. A live formula preview evaluates the expression.
5. On submit, `node.create` mutation fires.

### Edit Flow
1. User hovers a node and clicks the pencil icon.
2. Dialog opens pre-populated with existing data (name, type, formula, distribution, scenery values).
3. Changing the node type (CONSTANT to VARIABLE or vice versa) triggers a confirmation warning.
4. On submit, `node.update` mutation fires. If the node is CONSTANT and the value changed, `scenery.update` is also called.
5. Delete is available with a confirmation modal.

### Unite Modal Integration
From the node form, a "All years" link (for CONSTANT nodes in edit mode) can
open the `UniteModal`. This flow:

1. Saves the current default-year value to the scenery.
2. Closes the NodeFormDialog.
3. Opens the UniteModal with the node's scenery data.
4. When the UniteModal closes, the NodeFormDialog reopens and the project data
   is invalidated to pick up any changes made in the modal.

## CSV Import/Export

### CSV Export
Triggered from the VariablesTable "CSV" button. The export:

1. Builds a header row: `LABEL;NAME;year1;year2;...`
2. Iterates nodes in reverse order (matching legacy V1 behavior).
3. For VARIABLE nodes, uses `calculatedMap` values (formula-computed).
4. For CONSTANT nodes, uses raw scenery year values.
5. Values are formatted to 2 decimal places.
6. Delimiter is semicolon (`;`) for European locale compatibility.
7. Downloads as `{projectName}-{sceneryName}.csv`.

### JSON Export
From the BuildToolbar "More" menu, "Download JSON" serializes the entire project
object to a `.json` file.

### JSON Import
From the BuildToolbar "More" menu, "Upload JSON" reads a `.json` file and calls
`project.import` mutation, which replaces the project data server-side.

## Position Persistence

Node positions are saved to `project.position`, a JSON object keyed by node ID:

```ts
// Shape: Record<string, { x: number; y: number }>
{ "42": { x: 240, y: 108 }, "43": { x: 480, y: 72 }, ... }
```

On drag stop (`onNodeDragStop`), the handler:

1. Checks the lock state -- does nothing if locked.
2. Validates that position values are finite numbers.
3. Merges the dragged node's new position into the existing positions object
   (spread, not overwrite) to preserve other nodes' positions.
4. Calls `project.savePosition` mutation with the merged object.

Zoom level is debounced (500ms timeout) and saved via `project.saveZoom` on
every viewport change.

## Branch Visibility Filtering

Branch visibility is managed entirely in client state (`hiddenNodes: Set<number>`):

- **Hide**: When a node is hidden, all its descendants are recursively added to the set.
- **Show**: When a node is shown, all its descendants are recursively removed from the set.
- Hidden nodes are filtered out before building React Flow nodes and edges.
- The canvas shows a pill badge ("N hidden") in the top-right corner when any nodes are hidden.

The `BranchVisibilityModal` provides a full list of all project nodes with
eye/eye-off toggle buttons. A tier-level dropdown can bulk-toggle all nodes at
a specific tier level.

Note: This is separate from `hiddenTable`, which controls row visibility in the
VariablesTable and is persisted server-side via `node.setHiddenTable`.

## Variables Table

The `VariablesTable` is a collapsible panel at the bottom of the build page:

- Displays all nodes with tier badge, name, and value for the selected year.
- **Year navigation**: Left/right chevrons step through the project year range.
- **Scenery selector**: Dropdown to switch between scenery scenarios.
- **Search**: Text filter on node names.
- **Row selection**: Click rows to select; bulk "Hide" moves them to `hiddenTable`.
- **Show hidden**: Restores previously hidden table rows.
- **CSV export**: Triggers the `exportCsv` function described above.
- Values for VARIABLE nodes come from `calculatedMap`; CONSTANT nodes read directly from scenery data.
- Values are formatted with `toLocaleString("en-US")` with 2 decimal places.

## Calculated Values (VARIABLE Nodes)

VARIABLE nodes do not store values directly. Their values are computed from
formulas that reference other nodes:

```ts
const nodeMap = buildNodeMap(typedNodes(project.nodes));
const calculated = computeCalculatedValues(nodeData, projectData, nodeMap);
```

Both `buildNodeMap` and `computeCalculatedValues` come from `@ztris/shared`.
The result is a `calculatedMap: Map<nodeId, sceneryValues[]>` where each entry
contains per-scenery, per-year computed values. This map is passed to both
`BuildCanvas` (for node display values) and `VariablesTable` (for table cells).

## Thumbnail Capture (270-degree Rotation)

When the user navigates away from the build page (component unmount), a thumbnail
is captured using `html-to-image` (`toPng`):

1. The canvas container is rendered to a PNG data URL.
2. An off-screen `<canvas>` element rotates the image 270 degrees (3*PI/2 radians).
3. The rotated image is sent to the server via `project.updateThumb`.

The 270-degree rotation matches the V1 (Angular) behavior where project cards
display tree thumbnails in portrait orientation.

## Dependencies

| Package | Usage |
|---|---|
| `@xyflow/react` | React Flow library for node graph visualization |
| `html-to-image` | Canvas-to-PNG capture for thumbnail generation |
| `@ztris/shared` | `buildNodeMap`, `computeCalculatedValues`, `typedNodes`, `toProjectData`, `createLogger`, `evaluateExpression` |
| `lucide-react` | Icons throughout all components |
| `sonner` | Toast notifications for success/error feedback |
| `next/navigation` | `useRouter` for back navigation to `/projects` |

## Key Patterns

- **Single data source**: One `project.getById` query feeds all components. Mutations invalidate this query to trigger a full refresh.
- **Client-side visibility state**: `hiddenNodes` is a `Set<number>` in React state, not persisted to the server. `hiddenTable` is the server-persisted equivalent for the table view.
- **Debounced zoom save**: Zoom changes are debounced at 500ms to avoid excessive mutations during scroll-zoom.
- **Merge-based position save**: Dragging one node merges its position into the existing positions object rather than replacing all positions.
- **ReactFlowProvider wrapper**: The page component wraps `BuildPageInner` in `<ReactFlowProvider>` so that `useReactFlow()` hooks work inside child components.
- **Fit-on-first-render**: The canvas calls `fitView` once when nodes first appear, tracked by a `hasFitRef` to avoid re-triggering on data updates.
