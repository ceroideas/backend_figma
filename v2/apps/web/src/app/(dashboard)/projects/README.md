# Projects Page

## Purpose

The projects page (`page.tsx`) is the main dashboard landing screen after login. It lists all financial model projects belonging to the authenticated user in a responsive card grid. Users can create, edit, delete, and navigate to individual project pages from here.

## Page Layout

### Hero Section

- Time-of-day greeting ("Good morning/afternoon/evening") with a motivational subtitle.
- Stats bar (visible on `md+` screens) showing total model count and aggregate scenario count across all projects.
- "New Project" button (pill-shaped, dark) opens the `CreateProjectDialog`.
- An `EducationButton` for the `"projects"` page slug sits alongside the stats.

### Loading State

A 6-card `SkeletonCard` grid (from `@/components/ui/skeleton`) renders while `trpc.project.list` is fetching.

### Empty State

When the user has zero projects: centered illustration (folder icon), heading, description, and a CTA button that opens the create dialog.

### Project Grid

Responsive CSS grid: 1 column on mobile, 2 on `sm`, 3 on `lg`, 4 on `2xl`.

## Project Card

Each card is a `rounded-3xl` container with two regions:

### Cover Area (16:10 aspect ratio)

- If the project has a `thumb` (data URL), it renders as an `<img>`.
- Otherwise a CSS gradient is applied. Gradients are selected from a 12-item `GRADIENTS` array using `projectId % length`, or derived from `lineColor` if present.
- On hover the cover scales up slightly (`scale-105`) over 700ms.
- An **AI Cover** button appears on hover (top-right). Clicking it POSTs to `/api/generate-cover` to create a cover image via OpenRouter (see "Cover Image Generation" below). While generating, a spinner replaces the sparkles icon and the label changes to "Generating...". If a cover already exists, the label reads "Regenerate".

### Info Area

- Project name with an optional colored dot (`lineColor`).
- Metadata row: year range (Calendar icon), scenario count (Layers icon), relative time since last update (Clock icon).

### Hover Action Bar

On hover, a dark floating bar (`bg-neutral-900/90 backdrop-blur-xl`) slides up from the bottom. It contains:

| Button | Route | Icon |
|--------|-------|------|
| Build | `/project/[id]/build` | Hammer |
| Inspect | `/project/[id]/inspect` | Search |
| Sim | `/project/[id]/simulate` | Play |
| Edit | Opens `CreateProjectDialog` in edit mode | Pencil |
| Delete | Confirms via `window.confirm`, then calls `project.delete` mutation | Trash2 |

All navigation buttons call `navigateTo()` which stores the project ID in `localStorage` under `ztris-current-project` before routing.

## Create / Edit Project Dialog

`CreateProjectDialog` (`@/components/project/create-project-dialog.tsx`) is a `Dialog` component used for both creating and editing projects. The mode is determined by whether a `project` prop is provided.

### Form Fields

| Field | Type | Default | Notes |
|-------|------|---------|-------|
| Project Name | text input | `""` | Required |
| Year From | select (2000 to current+10) | current year | Constrains Year To |
| Year To | select | current+5 | Filtered to >= Year From |
| Default Year | select | none | Range: Year From to Year To |
| Scenarios | 1-10 named inputs | 1 empty | At least one required. Each has a delete (X) button. |
| Line Color | color swatches | first teal | 7 predefined RGB values rendered as circles |
| Default Growth | checkbox + number | off / 0% | 0-100 range, validated > 0 when enabled |

### Validation

Before submitting, the dialog checks:
- Name is non-empty.
- `yearFrom <= yearTo`.
- At least one scenario name has content.
- Growth percentage > 0 when growth is enabled.

### Mutations

- **Create**: `trpc.project.create` with `{ name, yearFrom, yearTo, sceneryNames, defaultYear, lineColor, defaultGrowth, defaultGrowthPercentage }`.
- **Edit**: `trpc.project.updateAll` which also accepts `sceneriesData` (array mapping old scenario indices to new names) for safe renaming.

Both mutations invalidate `project.list` on success and show a toast.

## Cover Image Generation

The `/api/generate-cover` route (`app/api/generate-cover/route.ts`) handles AI-powered cover creation:

1. Authenticates the user via `getSession()`.
2. Verifies the project belongs to the user.
3. Sends a prompt to **OpenRouter** using the `google/gemini-3-pro-image-preview` model. The default prompt requests a clean, minimal, teal-accented abstract image in 2:1 landscape format with no text.
4. Parses the response, handling three different image return formats (Gemini native, OpenAI multimodal, inline base64).
5. Saves the resulting data URL to `project.thumb` in the database.
6. Returns the image URL to the client, which invalidates `project.list` to refresh the card.

Requires `OPENROUTER_API_KEY` in the environment.

## Data Flow

```
page.tsx
  |-- trpc.project.list.useQuery()  -->  project.list router  -->  Prisma
  |-- trpc.project.delete.useMutation()
  |
  +-- <CreateProjectDialog>
        |-- trpc.project.create.useMutation()
        |-- trpc.project.updateAll.useMutation()
        |-- Both invalidate project.list on success
  |
  +-- generateCover()  -->  POST /api/generate-cover  -->  OpenRouter API  -->  Prisma update
```

## Navigation

Clicking a project card links to `/project/[id]/build` (the default view). The hover action bar provides shortcuts to `build`, `inspect`, and `simulate`. All navigation stores the selected project ID in `localStorage` (`ztris-current-project`) so the sidebar can highlight the active project.

## Dependencies

| Dependency | Usage |
|------------|-------|
| `@/lib/trpc-client` | tRPC hooks for queries and mutations |
| `next/link`, `next/navigation` | Client-side routing |
| `sonner` | Toast notifications |
| `lucide-react` | Icons (Plus, Trash2, Pencil, Hammer, Search, Play, Sparkles, Loader2, Calendar, Layers, Clock, FolderOpen, ArrowUpRight, X) |
| `@/lib/utils` (`cn`) | Tailwind class merging |
| `@/components/ui/dialog` | Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter |
| `@/components/ui/button` | Button component |
| `@/components/ui/input` | Input component |
| `@/components/ui/skeleton` | SkeletonCard for loading state |
| `@/components/education/education-button` | Contextual help button |
