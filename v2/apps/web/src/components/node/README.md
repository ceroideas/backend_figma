# Node Components

Components for creating, editing, and rendering financial model nodes in the Ztris V2 tree builder. These power the Build page's React Flow canvas and the node form dialog used across the application.

## File Overview

| File | Purpose |
|------|---------|
| `financial-node.tsx` | Custom React Flow node renderer for the tree canvas |
| `node-form-dialog.tsx` | Top-level dialog for creating and editing nodes (CONSTANT / VARIABLE) |
| `node-form-fields.tsx` | Shared form fields: type toggle, name, description |
| `formula-builder.tsx` | Token-based formula editor for VARIABLE nodes |
| `constant-value-editor.tsx` | Year-value input with distribution config (extracted variant) |
| `all-years-modal.tsx` | Full year-range editor with chart preview and growth % |
| `distribution-guide-modal.tsx` | Educational gallery of all 11 distribution types |

## Component Architecture

```
NodeFormDialog
  |-- NodeFormFields           (type toggle + name + description)
  |-- FormulaBuilder           (only when type === VARIABLE)
  |-- [inline value editor]    (only when type === CONSTANT)
  |     |-- DistributionChartPreview   (from shared/distribution-chart)
  |     |-- DistributionParams         (from shared/distribution-chart)
  |-- AllYearsModal            (opened via "All years" button)
  |     |-- UniteChart         (from scenery/unite-chart)
  |-- DistributionGuideModal   (opened via help icon next to distribution dropdown)

FinancialNode                  (standalone, used by React Flow)
ConstantValueEditor            (extracted version of the inline value editor)
```

## FinancialNode

Custom React Flow node component rendered inside the Build page canvas. Memoized with `React.memo` for performance.

### Props (`FinancialNodeData`)

| Prop | Type | Description |
|------|------|-------------|
| `label` | `string` | Node name displayed in uppercase |
| `value` | `number` | Computed or raw value, formatted as `de-DE` locale |
| `type` | `string` | `"CONSTANT"` or `"VARIABLE"` |
| `unit` | `string \| null` | Display unit (not currently rendered) |
| `tier` | `number` | Tree depth; tier 0 = root node (dark background) |
| `nodeId` | `number` | Database ID |
| `selected` | `boolean` | Adds ring highlight when selected |
| `constantColor` | `string` | RGB string (e.g. `"59,130,246"`) for CONSTANT node tinting |
| `hiddenChildCount` | `number` | Count of hidden children; shows a reveal button when > 0 |
| `onSelect` | `() => void` | Click handler to select this node |
| `onAddChild` | `() => void` | Toolbar action: add a child node |
| `onEdit` | `() => void` | Toolbar action: open node form dialog |
| `onHide` | `() => void` | Toolbar action: hide this branch |
| `onShow` | `() => void` | Toolbar action: reveal hidden children |

### Visual behavior

- **Root nodes (tier 0)**: Dark background (`#171717`), white text, stronger box shadow.
- **CONSTANT nodes**: Light-tinted background derived from `constantColor` at 88% lightness blend.
- **VARIABLE nodes**: White background with neutral border.
- **Hover toolbar**: Appears above the node on hover with add/edit/hide/show actions. An invisible bridge div fills the gap between node and toolbar so the mouse can travel without losing hover state.
- **Handles**: Invisible (`!w-0 !h-0`) left (target) and right (source) handles for edge routing. Not user-connectable.

## NodeFormDialog

The primary dialog for creating new nodes and editing existing ones. Manages all form state internally and delegates rendering to child components.

### Props

| Prop | Type | Description |
|------|------|-------------|
| `open` | `boolean` | Dialog visibility |
| `onOpenChange` | `(open: boolean) => void` | Toggle callback |
| `projectId` | `number` | Current project ID |
| `parentNodeId` | `number \| null` | Parent node for creation; `null` for root-level |
| `editNode` | `object \| null` | Existing node data when editing; `null` for create mode |
| `project` | `object` | Project metadata including `yearFrom`, `yearTo`, `defaultYear`, `nodes` |
| `selectedScenery` | `number` | Index of the active scenery (defaults to 0) |
| `onOpenUnite` | `(nodeId, sceneryId) => void` | Callback to open the Unite modal from the build page |

### Form state

The dialog tracks these pieces of state:

- `constante` (boolean): Whether the node is CONSTANT or VARIABLE.
- `variableName`, `variableDescription`: Basic metadata.
- `variableUnidad`: The default-year value for CONSTANT nodes.
- `calculos` (CalcItem[]): Visual formula tokens for display.
- `sendOperations` ((number|string)[]): Serialized formula tokens for the database.
- `distShape` (DistributionShape): Distribution configuration with all 16 numeric parameters.
- `sceneryId`, `sceneryYears`: Current scenery ID and its year-value map.

### Type switching

When editing an existing node and switching between CONSTANT and VARIABLE, a confirmation dialog warns that associated data may be lost. The pending change is stored in `pendingTypeChange` and only applied after the user confirms.

### Validation

- Name is required (toast error if blank).
- Percentage values (containing `%`) are auto-converted to decimals before save.
- Formula tokens are validated: consecutive operators are rejected, and variables require an operator between them.

### tRPC mutations

- `node.create` / `node.update` / `node.delete` -- all invalidate `project.getById` on success.
- `scenery.update` -- persists year values when saving or before opening the unite modal.

### Formula preview

A `useMemo` hook builds a real-time preview of the formula result. It resolves each node-ID token to its scenery value for the default year, joins them into an expression string, and evaluates via `evaluateExpression` from `@ztris/shared`.

### Distribution shape

For CONSTANT nodes, the dialog includes:
1. A dropdown to select from 11 distribution types (see list below).
2. A `DistributionChartPreview` (visx-based histogram + theoretical curve).
3. `DistributionParams` inputs that adapt to the selected distribution.
4. A help button opening the `DistributionGuideModal`.

The full `DistributionShape` object (all 16 params + name + type) is saved as a single-element JSON array on the node.

## NodeFormFields

Presentational component for the top section of the node form.

### Props (`NodeFormFieldsProps`)

| Prop | Type | Description |
|------|------|-------------|
| `constante` | `boolean` | Current type selection |
| `variableName` | `string` | Name input value |
| `variableDescription` | `string` | Description textarea value |
| `isEditing` | `boolean` | Whether in edit mode (unused in rendering but passed through) |
| `onToggleSwitch` | `(isConst: boolean) => void` | Type toggle callback |
| `onNameChange` | `(name: string) => void` | Name change callback |
| `onDescriptionChange` | `(desc: string) => void` | Description change callback |

Renders a pill-style toggle (Constant / Variable), a required name input, and an auto-expanding description textarea.

## FormulaBuilder

Token-based formula editor for VARIABLE nodes. Formulas are built by clicking variable chips and operator buttons, displayed as a drag-and-drop token strip.

### Props (`FormulaBuilderProps`)

| Prop | Type | Description |
|------|------|-------------|
| `calculos` | `CalcItem[]` | Visual token list (name + operator flag + optional ID) |
| `sendOperations` | `(number \| string)[]` | Serialized token IDs for persistence |
| `availableVariables` | `Array<{ id, name }>` | Other nodes that can be referenced |
| `formulaPreview` | `number \| null` | Live-computed result, shown below the token strip |
| `onAddVariable` | `(variable) => void` | Add a node reference token |
| `onAddCalculo` | `(operator: string) => void` | Add an operator token |
| `onAddCustom` | `(value: string) => void` | Add a literal numeric value |
| `onRemoveItem` | `(index: number) => void` | Remove a token by index |
| `onReorder` | `(from, to) => void` | Drag-and-drop reorder |

### CalcItem

```typescript
interface CalcItem {
  name: string;       // Display label (node name or operator symbol)
  operator: boolean;  // true for operators, false for variables/values
  id?: number | string;
  img?: string;
}
```

### Sections

1. **Add variable**: Chip buttons for all available nodes. Highlighted when already in the formula.
2. **Add operators**: A "custom" button (opens inline input for literal values) plus all operators from `OPERATOR_LABELS` (`+`, `-`, `*`, `/`, `(`, `)`, etc.).
3. **Calculation strip**: Drag-and-drop token list. Click any token to remove it. Operators render in mono font with light background; variables render dark with a database icon. Dragging adds a ring highlight on the drop target.
4. **Formula preview**: Shows the computed result in `de-DE` locale format when the formula is valid.

## ConstantValueEditor

An extracted, reusable variant of the inline value editor found in `NodeFormDialog`. Useful when embedding the value + distribution editor in contexts outside the main dialog.

### Props (`ConstantValueEditorProps`)

| Prop | Type | Description |
|------|------|-------------|
| `defaultYear` | `number` | Year label shown on the input |
| `variableUnidad` | `string` | Current value string |
| `isEditing` | `boolean` | Whether in edit mode |
| `sceneryId` | `number \| null` | Scenery database ID |
| `distShape` | `DistributionShape` | Current distribution config |
| `chartKey` | `number` | Key to force chart re-render |
| `onUnitChange` | `(value: string) => void` | Value change handler |
| `onDistShapeChange` | `(shape) => void` | Full shape replacement |
| `onChartKeyIncrement` | `() => void` | Trigger chart refresh |
| `onOpenUnite` | `() => void` | Open the all-years modal |
| `onDistParamChange` | `(key, value) => void` | Individual param update |

## AllYearsModal

A full-screen dialog for editing values across all years in a scenery, with a live line chart preview.

### Props (`AllYearsModalProps`)

| Prop | Type | Description |
|------|------|-------------|
| `open` / `onOpenChange` | `boolean` / `fn` | Dialog control |
| `nodeName` | `string` | Title display |
| `years` | `Record<string, number>` | Initial year-value map |
| `defaultYear` | `number` | The project's default year (base for growth) |
| `yearFrom` / `yearTo` | `number` | Year range |
| `isLocked` | `boolean` | Disables inputs when true (default: false) |
| `onSave` | `(years: Record<string, number>) => void` | Save callback with updated map |

### Features

- **Year grid**: Responsive grid of year cards, each showing the year label, an editable numeric input, and the year-over-year percentage change.
- **Live chart**: A `UniteChart` component (from `scenery/unite-chart`) renders a draggable line chart. Dragging data points updates the input values in real-time.
- **Growth %**: Enter a percentage and click Apply to compound-grow all values forward from the default year.
- **Percentage input**: Values containing `%` are auto-converted to decimals.

## DistributionGuideModal

An educational reference modal showing all 11 supported distribution types in a gallery grid with animated transitions.

### Props

| Prop | Type | Description |
|------|------|-------------|
| `open` / `onOpenChange` | `boolean` / `fn` | Dialog control |
| `currentDistName` | `string` | The currently active distribution (highlighted with "Active" badge) |
| `onSelectDistribution` | `(name: string) => void` | Callback when user picks a distribution |

### Two-panel design

1. **Gallery view**: A staggered-animation grid of distribution cards, each with an icon (from `shared/distribution-icons`) and a short description. The currently active distribution shows a teal highlight and "Active" badge.
2. **Detail view**: Clicking a card transitions (via `framer-motion` AnimatePresence) to a detail view with the distribution icon, full markdown educational content (from `content/education/distributions`), and a "Use this distribution" button.

A `NAME_TO_EDUCATION` mapping translates UI names (Spanish-ised, e.g. "Uniforme", "Exponencial", "Binominal") to education content headings (English, e.g. "Uniform", "Exponential", "Binomial").

## Supported Distributions

All 11 distributions with their configurable parameters:

| Distribution | Parameters |
|-------------|------------|
| Normal | mean, stDev |
| Uniforme (Uniform) | min, max |
| Exponencial (Exponential) | rate |
| Triangular | min, mode, max |
| Poisson | lamda (rate) |
| Binominal (Binomial) | trials, probability |
| Lognormal | mean, stDev |
| Geometric | probability |
| Weibull | form, scale |
| Beta | alpha, beta |
| Hypergeometric | population, success, trials |

## Dependencies

### Internal packages
- `@ztris/shared` -- `evaluateExpression`, `OPERATORS`, `OPERATOR_LABELS`

### Internal components
- `@/components/shared/distribution-chart` -- `DistributionShape`, `DistributionChartPreview`, `DistributionParams`, `DistParam`, `DISTRIBUTION_NAMES`, `defaultDistShape`, `getDistributionChartData`
- `@/components/shared/distribution-icons` -- `SHAPES`, `DistributionIcon`
- `@/components/scenery/unite-chart` -- `UniteChart` (draggable line chart)
- `@/components/education/markdown-renderer` -- `MarkdownRenderer`
- `@/content/education/distributions` -- `distributionsEducation` (markdown content)
- `@/components/ui/*` -- Dialog, Button, Input, Label (shadcn/ui primitives)
- `@/lib/trpc-client` -- tRPC React Query hooks
- `@/lib/utils` -- `cn` (classname merge)
- `@/lib/motion` -- `staggerContainer`, `staggerItem` (framer-motion variants)

### External libraries
- `@xyflow/react` -- React Flow (Handle, Position, NodeProps)
- `framer-motion` -- AnimatePresence, motion components
- `lucide-react` -- Icons (Plus, Pencil, EyeOff, Eye, Database, X, HelpCircle, ChevronLeft)
- `sonner` -- Toast notifications
