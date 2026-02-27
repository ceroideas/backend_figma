# Components Directory

Technical reference for all React components under `apps/web/src/components/`.

---

## Directory Structure

```
components/
  providers.tsx              -- tRPC + React Query provider wrapper
  auth/                      -- Authentication UI
  charts/                    -- Standalone chart components (visx)
  chat/                      -- AI chat drawer + artifact renderers
  education/                 -- In-app educational content system
  layout/                    -- Shell chrome (sidebar, header)
  marketing/                 -- Public marketing site components
  node/                      -- Financial node CRUD and formula editing
  project/                   -- Project creation/editing dialogs
  scenery/                   -- Scenario (scenery) management and charts
  shared/                    -- Cross-cutting components (dialogs, charts)
  simulation/                -- Monte Carlo simulation config modals
  ui/                        -- Primitive UI components (shadcn/ui-based)
```

---

## Component Inventory by Category

### providers

**File:** `providers.tsx`

Root-level client component that wraps the application in `trpc.Provider` and `QueryClientProvider`. Instantiates the tRPC client and a `QueryClient` with 30-second stale time and `refetchOnWindowFocus: false`.

---

### layout

Purpose: Application shell chrome used by the `(dashboard)` layout.

| File | Export | Description |
|------|--------|-------------|
| `header.tsx` | `Header` | Top bar with page title, breadcrumb navigation (`Projects > Project Name > Section`), back button, and slot for action children. |
| `sidebar.tsx` | `Sidebar` | Dual-mode sidebar: icon-only on desktop (72px), full-width drawer on mobile. Contains main nav (Projects), project sub-nav (Build, Inspect, Simulate, Scenario, Waterfall), optional admin section, and logout. Reads `ztris-current-project` from localStorage to build project routes. |

**Props patterns:**
- `HeaderProps`: `{ title, showBack?, projectName?, children? }`
- `SidebarProps`: `{ isAdmin? }`

---

### auth

Purpose: Authentication pages (login, register, password reset).

| File | Export | Description |
|------|--------|-------------|
| `auth-card.tsx` | `AuthPage` | Animated dual-panel auth page. Login/register forms cross-fade; teal gradient image panel slides between halves on desktop. |
| `auth-card.tsx` | `AuthCard` | Standalone card wrapper for pages like reset-password. Takes `children` and `formPosition`. |

Internal sub-components (not exported):
- `LoginForm` -- react-hook-form + Zod (`loginSchema` from `@ztris/shared`), calls `/api/auth/login`.
- `RegisterForm` -- react-hook-form + Zod (local `registerSchema`), calls `/api/auth/register`.
- `ImagePanel` -- Decorative gradient panel with floating stats cards.
- `FormSide` -- Layout wrapper with brand badge and footer.

**Props patterns:**
- `AuthPage`: `{ initialMode?: "login" | "register" }`
- `AuthCard`: `{ children, formPosition?: "left" | "right" }`

---

### node

Purpose: CRUD for financial tree nodes (CONSTANT and VARIABLE types), formula building, distribution shape configuration, and per-year value editing.

| File | Export | Description |
|------|--------|-------------|
| `node-form-dialog.tsx` | `NodeFormDialog` | Primary dialog for creating/editing nodes. Orchestrates sub-components, manages form state, calls `node.create` / `node.update` / `node.delete` / `scenery.update` mutations. Handles constant/variable toggle with type-change warning, formula builder, distribution shape selector, and "all years" link. |
| `node-form-fields.tsx` | `NodeFormFields` | Constant/Variable toggle switch + name + description inputs. Pure presentational. |
| `formula-builder.tsx` | `FormulaBuilder` | Visual formula token editor for VARIABLE nodes. Shows available variables, operator buttons (+, -, *, /, parentheses), custom value input. Supports drag-and-drop reordering. Displays live formula preview result. |
| `constant-value-editor.tsx` | `ConstantValueEditor` | Value input for CONSTANT nodes: default year value, distribution shape selector dropdown, chart preview, and parameter editor. Delegates to `shared/distribution-chart.tsx` exports. |
| `all-years-modal.tsx` | `AllYearsModal` | Dialog showing all year values for a node's scenery with editable inputs, growth percentage application, and a `UniteChart` line chart. |
| `financial-node.tsx` | `FinancialNode` | React Flow custom node renderer. Displays node label, formatted value, type/tier indicators, action buttons (add child, edit, show/hide). Uses `memo` for performance. |

**Composition:**
```
NodeFormDialog
  -> NodeFormFields
  -> FormulaBuilder          (when VARIABLE)
  -> ConstantValueEditor     (when CONSTANT, uses distribution-chart exports)
  -> AllYearsModal           (sub-dialog, uses UniteChart)
```

**Props patterns:**
- All dialogs follow `{ open, onOpenChange, ...data }`.
- `NodeFormDialog` receives the full `editNode` object, `project` context, `selectedScenery` index, and `onOpenUnite` callback.
- `FormulaBuilder` uses callback props: `onAddVariable`, `onAddCalculo`, `onAddCustom`, `onRemoveItem`, `onReorder`.

---

### scenery

Purpose: Scenario (scenery) management -- per-node, per-scenario year values, dynamic year formulas, growth controls, and interactive charts.

| File | Export | Description |
|------|--------|-------------|
| `unite-modal.tsx` | `UniteModal` | Full scenario management dialog. Scenario selector, year value grid, dynamic year formula builder, lock/unlock, create new scenario, growth percentage, and chart. Uses `node.getById` query, `scenery.update`/`scenery.create` mutations. |
| `unite-chart.tsx` | `UniteChart` | Interactive visx area+line chart for year values. Supports drag-to-edit data points (mouse drag updates values directly on the SVG). Uses `ParentSize` for responsive sizing. |
| `unite-controls.tsx` | `UniteControls` | Header controls for the unite modal: node name, scenario dropdown, create-new button. |
| `unite-scenery-form.tsx` | `UniteSceneryForm` | Reusable form for both create and edit modes: name input, year value inputs, lock checkbox, create button. |
| `growth-controls.tsx` | `GrowthControls` | Growth percentage input + "Apply" button. Applies compound growth from the default year forward. |
| `dynamic-year-formula-popover.tsx` | `DynamicYearFormulaPopover` | Popover for building dynamic year formulas: variable picker, operator buttons, custom input, formula token display. |
| `scenery-table.tsx` | `SceneryTable` | Editable table of scenery values per year, used on the scenario page. Calls `scenery.update` on value change. |

**Composition:**
```
UniteModal
  -> UniteControls
  -> UniteSceneryForm        (create or edit mode)
  -> DynamicYearFormulaPopover (for years after defaultYear)
  -> UniteChart
  -> GrowthControls          (inline in UniteModal currently)
```

---

### simulation

Purpose: Monte Carlo simulation distribution shape selection and parameter configuration.

| File | Export | Description |
|------|--------|-------------|
| `shape-modal.tsx` | `ShapeModal` | Gallery grid of 12 distribution types with SVG miniatures and descriptions. User picks a shape, clicks "Next" to configure parameters. Uses `framer-motion` stagger animations. |
| `simulation-shape-modal.tsx` | `SimulationShapeModal` | Parameter editor dialog for a selected distribution. Shows live chart preview and editable parameter inputs. Delegates chart rendering to `shared/distribution-chart.tsx`. |

**Composition:**
```
(Simulate page)
  -> ShapeModal              (pick distribution type)
  -> SimulationShapeModal    (configure parameters, uses DistributionChartPreview + DistributionParams)
```

---

### shared

Purpose: Cross-cutting components reused across multiple feature areas.

| File | Export(s) | Description |
|------|-----------|-------------|
| `distribution-chart.tsx` | `DistributionChartPreview`, `DistributionParams`, `DistParam`, `getDistributionChartData`, `DISTRIBUTION_NAMES`, `DistributionShape`, `defaultDistShape` | Central distribution chart system. Contains chart data generators for all 11 distribution types (Normal, Uniform, Exponential, Triangular, Poisson, Binomial, Lognormal, Geometric, Weibull, Beta, Hypergeometric). Renders visx bar+line charts. `DistributionParams` renders the correct parameter inputs per distribution type. Used by `node-form-dialog`, `constant-value-editor`, `simulation-shape-modal`, and `shape-modal`. |
| `confirm-dialog.tsx` | `ConfirmDialog` | Generic confirmation dialog with configurable title, message, button labels, pending state, and custom confirm button styling. |
| `information-modal.tsx` | `InformationModal` | Searchable, toggleable list of node items with values and percentages. Used on the simulate page for selecting active nodes. |

**Props patterns:**
- `ConfirmDialog`: `{ open, title, message, confirmLabel, cancelLabel?, confirmClassName?, isPending?, pendingLabel?, onConfirm, onCancel }`
- `InformationModal`: `{ open, onOpenChange, items: InformationItem[], baseValue, onSave }`

---

### charts

Purpose: Standalone chart components that render full data visualizations.

| File | Export | Description |
|------|--------|-------------|
| `visx-waterfall.tsx` | `VisxWaterfall` | Waterfall chart built with visx. Supports absolute, relative, and total measure types. Renders connector lines between bars, hover states, and `de-DE` locale number formatting. Wraps `ParentSize` for responsive width. |

---

### education

Purpose: In-app educational content system. Displays contextual help content as a right-side drawer.

| File | Export | Description |
|------|--------|-------------|
| `education-button.tsx` | `EducationButton` | BookOpen icon button that opens the education drawer for a given `pageSlug`. Looks up content via `getPageContent()`. Renders nothing if no content exists for the slug. |
| `education-drawer.tsx` | `EducationDrawer` | Animated right-side drawer (framer-motion spring). Displays multi-section educational content with a tabbed section navigator. |
| `markdown-renderer.tsx` | `MarkdownRenderer` | Styled ReactMarkdown renderer with `remark-gfm`. Maps heading, paragraph, list, code, table, and blockquote elements to Tailwind-styled components. |

**Composition:**
```
EducationButton
  -> EducationDrawer
    -> MarkdownRenderer
```

---

### chat

Purpose: AI-powered chat interface with tool rendering.

| File | Export | Description |
|------|--------|-------------|
| `ZtrisChatDrawer.tsx` | `ZtrisChatDrawer` | Thin dynamic-import wrapper around `@/visx/chat/ChatDrawer` (loaded client-side only, SSR disabled). |
| `artifacts/MutationCard.tsx` | -- | Renders mutation operation results in the chat. |
| `artifacts/NodeTreeMini.tsx` | -- | Mini node tree visualization for chat artifacts. |
| `artifacts/SimulationHistogram.tsx` | -- | Histogram chart artifact for simulation results in chat. |
| `artifacts/ZtrisToolRenderer.tsx` | -- | Routes chat tool calls to the appropriate artifact renderer. |

---

### project

Purpose: Project creation and editing.

| File | Export | Description |
|------|--------|-------------|
| `create-project-dialog.tsx` | `CreateProjectDialog` | Dialog for creating or editing projects. Handles project name, year range (yearFrom/yearTo), default year, scenario names (dynamic list), line color picker, and growth percentage toggle. Calls `project.create` / `project.updateAll` mutations. |

**Props patterns:**
- `{ open, onOpenChange, project?: ProjectForEdit | null, onSuccess? }`

---

### marketing

Purpose: Public-facing marketing/landing page components.

| File | Export(s) | Description |
|------|-----------|-------------|
| `marketing-nav.tsx` | `MarketingNav` | Fixed top navigation bar with scroll-triggered styling (glassmorphism on scroll). Links to content pages (Value Tree, Monte Carlo, Escenarios, etc.). Mobile hamburger menu. |
| `marketing-footer.tsx` | `MarketingFooter` | Site footer with brand, content page links, platform links, and legal section. |
| `section.tsx` | `Section`, `PillarBadge`, `springSnappy`, `springGentle` | Reusable marketing section wrapper with InView animation (fade up). Also exports spring configs and a numbered badge component. |

---

### ui

Purpose: Low-level primitive components. Based on shadcn/ui patterns but implemented as custom components (not using Radix UI primitives).

| File | Export(s) | Description |
|------|-----------|-------------|
| `button.tsx` | `Button`, `buttonVariants` | Button with `class-variance-authority` variants: default, destructive, outline, secondary, ghost, link. Sizes: default, sm, lg, icon. |
| `card.tsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Compound card component with semantic sections. |
| `dialog.tsx` | `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter` | Custom modal dialog implementation (not Radix). Fixed positioning, backdrop blur overlay, close button via `onClose` prop. |
| `input.tsx` | `Input` | Styled text input with focus ring. |
| `label.tsx` | `Label` | Styled form label. |
| `skeleton.tsx` | `Skeleton`, `SkeletonText`, `SkeletonCard`, `SkeletonTable` | Loading placeholder components: generic pulse div, multi-line text skeleton, card skeleton, table skeleton. |
| `spotlight.tsx` | `Spotlight` | Framer Motion spotlight effect that follows cursor position within a parent container. Used on marketing pages. |
| `text-rotate.tsx` | `TextRotate` | Animated text rotation with configurable split (word, character, line), stagger timing, and loop control. Uses AnimatePresence. |
| `tilt.tsx` | `Tilt` | 3D tilt effect on hover using Framer Motion spring physics. |

---

## Shared Patterns

### Dialog Pattern

All modal dialogs follow a consistent structure:

```tsx
interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // ... domain-specific props
}

function MyDialog({ open, onOpenChange, ...props }: Props) {
  // State management, tRPC mutations
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)} className="max-w-...">
        <DialogHeader>
          <DialogTitle>...</DialogTitle>
        </DialogHeader>
        {/* Body */}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

The `Dialog` component is a custom implementation (not Radix). It renders a fixed overlay with a blurred backdrop. `DialogContent` accepts an optional `onClose` prop to render an X button.

### Form Pattern

Forms that perform CRUD operations follow this pattern:
1. `useState` for each field (not react-hook-form, except in `auth-card.tsx`).
2. `useEffect` syncs form state when `open` changes or `editNode`/`project` data arrives.
3. tRPC mutations declared via `trpc.<router>.<method>.useMutation()` with `onSuccess` invalidating relevant queries.
4. Validation via inline checks in the submit handler, with `toast.error()` for user feedback.
5. `isPending` from mutations disables the submit button and changes its label.

### Chart Pattern

All charts use visx (not Chart.js or Recharts for core charts):
1. An inner SVG component receives `width` and `height` as props.
2. `ParentSize` from `@visx/responsive` wraps the inner component for responsive sizing.
3. `useMemo` computes scales (`scaleBand`, `scaleLinear`, `scalePoint`) from data.
4. Colors come from `@/lib/ztris-palette` (`ztris` object).
5. Number formatting uses `de-DE` locale for European number formatting.

### tRPC Integration

- All data-fetching components are `"use client"` and use `trpc.useUtils()` for cache invalidation.
- Queries: `trpc.<router>.<method>.useQuery({ ... }, { enabled: ... })`.
- Mutations: `trpc.<router>.<method>.useMutation({ onSuccess, onError })`.
- Cache invalidation after mutations: `utils.<router>.<method>.invalidate({ ... })`.

---

## Component Relationship Map

```
(dashboard) layout
  -> Sidebar
  -> Header
  -> EducationButton -> EducationDrawer -> MarkdownRenderer
  -> ZtrisChatDrawer

Build page
  -> FinancialNode (React Flow custom node)
  -> NodeFormDialog
    -> NodeFormFields
    -> FormulaBuilder
    -> ConstantValueEditor -> DistributionChartPreview, DistributionParams
    -> AllYearsModal -> UniteChart
  -> UniteModal -> UniteControls, UniteSceneryForm, UniteChart, DynamicYearFormulaPopover

Simulate page
  -> ShapeModal
  -> SimulationShapeModal -> DistributionChartPreview, DistributionParams
  -> InformationModal

Scenario page
  -> SceneryTable

Waterfall page
  -> VisxWaterfall

Projects page
  -> CreateProjectDialog

Auth pages
  -> AuthPage (login/register)
  -> AuthCard (reset-password)

Marketing pages
  -> MarketingNav
  -> MarketingFooter
  -> Section, PillarBadge
  -> Spotlight, Tilt, TextRotate (visual effects)
```
