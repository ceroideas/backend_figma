# Chat Components

Ztris-specific wrappers and artifact renderers for the AI chat drawer.
These components sit between the dashboard layout and the generic visx chat
system, adding domain-aware tool rendering and tRPC cache invalidation.

## Directory Structure

```
chat/
  ZtrisChatDrawer.tsx              -- Entry point (dynamic import wrapper)
  artifacts/
    ZtrisToolRenderer.tsx          -- Tool-call router / dispatcher
    NodeTreeMini.tsx               -- Tree visualisation for list_nodes
    SimulationHistogram.tsx        -- Stats + percentile bars for run_simulation
    MutationCard.tsx               -- Success / error card for mutation tools
```

## Components

### ZtrisChatDrawer

Thin client-only wrapper that dynamically imports `@/visx/chat/ChatDrawer`
with `ssr: false`. This avoids bundling the entire chat system on the server.

**Props:** none -- it is self-contained.

**Mounted in:** `app/(dashboard)/layout.tsx`, so the drawer is available on
every dashboard page.

### ChatDrawer (visx layer -- `@/visx/chat/ChatDrawer`)

The actual drawer UI. Key behaviour:

| Aspect | Detail |
|--------|--------|
| **Toggle** | Floating action button fixed at `bottom: 24px; right: 24px`. Click toggles `open` state. |
| **Positioning** | Full-height right-side panel (`position: fixed; top/right/bottom: 0; width: 660px`). |
| **Animation** | Framer Motion spring (`damping: 28, stiffness: 300`) slides from `x: 100%` to `x: 0`. |
| **Backdrop** | Semi-transparent overlay (`rgba(0,0,0,0.15)`). Clicking it closes the drawer. |
| **Focus** | Auto-focuses the first `<input>` or `<textarea>` inside the panel 100 ms after open. |
| **Keyboard isolation** | `onKeyDown` / `onKeyUp` call `stopPropagation()` so keystrokes do not leak to the page beneath. |
| **Z-index** | Uses theme tokens (`zIndex.modal` for panel/FAB, `zIndex.tooltip` for backdrop). |
| **Inner content** | Renders `<ChatPanel />` from the visx chat system, which in turn uses `ChatPanelAI` for AI interactions. |

### ZtrisToolRenderer

Central dispatcher that intercepts AI tool calls and renders domain-specific
artifact cards. It is imported by `@/visx/chat/ChatPanelAI` as `ToolRenderer`.

**Props (ZtrisToolRendererProps):**

| Prop | Type | Description |
|------|------|-------------|
| `toolName` | `string` | Name of the tool being called (e.g. `"add_node"`). |
| `toolCallId` | `string` | Unique ID for this tool invocation. |
| `state` | `'input-streaming' \| 'input-available' \| 'output-available' \| 'output-error'` | Current lifecycle state. |
| `input` | `Record<string, unknown>` | Arguments the AI passed to the tool. |
| `output` | `unknown` (optional) | Tool result once available. |
| `width` | `number` (optional) | Available render width. |
| `siblingParts` | `any[]` (optional) | Other parts in the same message. |
| `partIndex` | `number` (optional) | Index of this part among siblings. |

**Behaviour:**

1. If the tool is not in the Ztris set, delegates to the generic visx
   `ToolRenderer`.
2. While `state !== "output-available"`, shows a spinner.
3. When a **mutation tool** (`add_node`, `update_node`, `delete_node`,
   `update_scenery`, `set_formula`) succeeds, invalidates the relevant tRPC
   queries (`project.getById`, `project.list`) so the build page refreshes.
   A `ref` guard prevents duplicate invalidations per tool call.
4. Routes output to the correct artifact component by tool name.

### NodeTreeMini

Renders a compact hierarchical tree of project nodes returned by `list_nodes`.

**Props (NodeTreeMiniProps):**

| Prop | Type | Description |
|------|------|-------------|
| `nodes` | `NodeData[]` | Array of `{ id, name, tier, type, parentNodeId, unit, formula }`. |
| `projectName` | `string` (optional) | Displayed as a header above the tree. |

Builds a parent-child tree in memory and renders with indentation (16 px per
level). CONSTANT nodes show a blue dot and "C" badge; VARIABLE nodes show
amber and "V". Empty state handled with italic placeholder.

### SimulationHistogram

Displays Monte Carlo simulation results as a stats grid and percentile bar
chart.

**Props (SimulationHistogramProps):**

| Prop | Type | Description |
|------|------|-------------|
| `output.steps` | `number` | Number of simulation iterations. |
| `output.sampleCount` | `number` | Sample count. |
| `output.percentiles` | `Record<string, number>` | Percentile key-value pairs. |
| `output.executionTime` | `number` | Seconds elapsed. |
| `output.mean` | `number` | Mean value. |
| `output.min` | `number` | Minimum value. |
| `output.max` | `number` | Maximum value. |
| `output.stdDev` | `number` | Standard deviation. |

Numbers are formatted with `de-DE` locale. Percentile bars are proportional
to the maximum absolute value; P50 bar is highlighted in brighter blue.

### MutationCard

Generic success/error feedback card for mutation tool calls.

**Props (MutationCardProps):**

| Prop | Type | Description |
|------|------|-------------|
| `toolName` | `string` | Tool name used to look up a human-readable label. |
| `output` | `Record<string, unknown>` | Tool result; checked for `.success` and `.error`. |

On error, renders a red card with the error message. On success, renders a
green card with contextual details extracted from `output.node`,
`output.deleted`, or `output.scenery`.

## AI Integration

The chat system uses Vercel AI SDK conventions. The visx `ChatPanelAI`
component streams tool calls from the AI backend. Each tool call passes
through `ZtrisToolRenderer`, which:

- Recognises 8 Ztris-specific tools: `list_nodes`, `add_node`,
  `update_node`, `delete_node`, `update_scenery`, `set_formula`,
  `run_simulation`, `query_project_db`.
- Renders inline artifacts (trees, charts, tables, status cards).
- Automatically invalidates tRPC cache after successful mutations so the
  rest of the dashboard stays in sync.
- Falls back to the visx generic `ToolRenderer` for non-Ztris tools.

## Dependencies

| Package | Used by |
|---------|---------|
| `react`, `next/dynamic` | ZtrisChatDrawer (dynamic import) |
| `framer-motion` | ChatDrawer (visx layer) animation |
| `lucide-react` | MutationCard icons (CheckCircle, XCircle) |
| `@/lib/trpc-client` | ZtrisToolRenderer (cache invalidation) |
| `@/visx/chat/*` | ChatDrawer, ChatPanel, ToolRenderer base |
