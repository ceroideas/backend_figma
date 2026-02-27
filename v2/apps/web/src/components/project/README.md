# Project Components

Components for creating and editing financial model projects. Currently contains a single dual-purpose dialog used on the Projects listing page.

---

## Components

### `CreateProjectDialog`

**File:** `create-project-dialog.tsx`

A modal dialog that handles both project creation and editing. The mode is determined by whether a `project` prop is passed.

#### Props

```ts
interface Props {
  open: boolean;                          // Controls dialog visibility
  onOpenChange: (open: boolean) => void;  // Callback when open state changes
  project?: ProjectForEdit | null;        // Pass existing project data to enter edit mode
  onSuccess?: () => void;                 // Called after successful create/update
}

interface ProjectForEdit {
  id: number;
  name: string;
  yearFrom: number;
  yearTo: number;
  sceneryNames: unknown;       // JSON string[] stored in Prisma
  defaultYear: number | null;
  lineColor: string | null;
  defaultGrowth: number | null;
  defaultGrowthPercentage: number | null;
}
```

#### Form Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| Project Name | text input | `""` | Required. Validated on submit. |
| Year From | select (2000 to current+10) | Current year | Start of the project time range. |
| Year To | select (yearFrom to current+10) | Current year + 5 | End of the project time range. Auto-constrained to >= yearFrom. |
| Default Year | select (yearFrom..yearTo) | `null` | Optional baseline year for growth calculations. |
| Scenarios | dynamic list (1-10 inputs) | 1 empty slot | At least one non-empty name required. Adjustable count via dropdown. Each row has a delete button (when count > 1). |
| Line Color | color picker (7 preset teal/blue swatches) | First swatch | RGB string format: `"20,184,166"`. |
| Default Growth | checkbox + number input | Off, 0% | When enabled, percentage must be > 0 and <= 100. |

#### Behavior

- **Create mode** (`project` is `undefined`/`null`): Form resets to defaults when opened. Calls `trpc.project.create` with `createProjectSchema` input.
- **Edit mode** (`project` is provided): Form populates from the project object. Calls `trpc.project.updateAll` with `updateAllProjectSchema` input, which runs inside a Prisma transaction to reconcile scenario renames and year-range changes across all existing node sceneries.
- On success, both modes invalidate `project.list` cache, close the dialog, show a toast, and call `onSuccess` if provided.
- The submit button shows `"Creating..."` / `"Saving..."` while the mutation is pending and is disabled during that time.

---

## Usage on the Projects Page

The Projects page (`app/(dashboard)/projects/page.tsx`) renders two instances of the dialog:

```tsx
// Create mode -- triggered by "New Project" button
<CreateProjectDialog open={showCreate} onOpenChange={setShowCreate} />

// Edit mode -- triggered by pencil icon on a project card
{editProject && (
  <CreateProjectDialog
    open={true}
    onOpenChange={(open) => { if (!open) setEditProject(null); }}
    project={editProject}
  />
)}
```

The edit project state is populated by extracting the relevant fields from the project list query result when the user clicks the edit button on a project card.

---

## Project Management Flow

```
Projects Page
  |
  |-- [New Project] button --> CreateProjectDialog (create mode)
  |     |-- fills form, submits
  |     |-- calls trpc.project.create
  |     |-- invalidates project.list --> page re-renders with new project
  |
  |-- [Edit] button on card --> CreateProjectDialog (edit mode)
  |     |-- pre-populates form from existing project
  |     |-- submits to trpc.project.updateAll (transactional)
  |     |   |-- reconciles scenery renames across all nodes
  |     |   |-- adjusts year ranges on existing scenery records
  |     |-- invalidates project.list --> page re-renders
  |
  |-- [Delete] button on card --> window.confirm --> trpc.project.delete
        |-- CASCADE deletes nodes + sceneries
        |-- invalidates project.list
```

---

## tRPC Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `project.list` | query | Fetch all projects for the authenticated user. |
| `project.create` | mutation | Create a new project with name, year range, scenarios, color, growth. |
| `project.updateAll` | mutation | Update project and reconcile all node sceneries in a transaction. |
| `project.delete` | mutation | Delete project (Prisma CASCADE handles nodes/sceneries). |

Validation schemas are defined in `@ztris/shared` (`packages/shared/src/validation/schemas.ts`):
- `createProjectSchema` -- name (required), yearFrom, yearTo, sceneryNames, optional defaultYear/lineColor/growth fields.
- `updateAllProjectSchema` -- id (required), all other fields optional, plus `sceneriesData` array for mapping old-to-new scenario names.

---

## Dependencies

| Package | Usage |
|---------|-------|
| `react` | `useState`, `useEffect`, `useMemo` for form state and derived values |
| `@/lib/trpc-client` | `trpc.useUtils()` for cache invalidation, `trpc.project.*` for queries/mutations |
| `@/components/ui/dialog` | `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogFooter` |
| `@/components/ui/button` | `Button` with `variant` and `size` props |
| `@/components/ui/input` | `Input` for text/number fields |
| `@/components/ui/label` | `Label` for form labels |
| `@/lib/utils` | `cn` classname merge utility |
| `sonner` | `toast` for success/error notifications |
| `lucide-react` | `X` icon for scenario row delete buttons |

---

## Constants

```ts
const LINE_COLORS = [
  "20,184,166",   // teal-500
  "13,148,136",   // teal-600
  "15,118,110",   // teal-700
  "54,162,235",   // blue
  "75,192,192",   // cyan
  "17,94,89",     // teal-800
  "201,203,207",  // gray
];
```

Colors are stored as comma-separated RGB strings (e.g., `"20,184,166"`) and rendered via `rgb()` in inline styles.
