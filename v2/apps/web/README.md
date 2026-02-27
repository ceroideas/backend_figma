# @ztris/web

Next.js 15 App Router frontend for the Ztris financial modeling platform. Part of a Turborepo monorepo that also includes `@ztris/db`, `@ztris/shared`, `@ztris/trpc`, and `@ztris/worker`.

---

## Table of Contents

- [App Router Structure](#app-router-structure)
- [Page Inventory](#page-inventory)
- [Component Hierarchy](#component-hierarchy)
- [Custom Hooks](#custom-hooks)
- [State Management](#state-management)
- [Authentication Flow](#authentication-flow)
- [API Routes](#api-routes)
- [Configuration](#configuration)
- [Styling](#styling)
- [Visx Chart Library](#visx-chart-library)
- [Lib Utilities](#lib-utilities)

---

## App Router Structure

The app uses Next.js route groups to separate concerns via distinct layouts. The root layout (`app/layout.tsx`) wraps everything with the `Providers` component (tRPC + React Query) and a Sonner `Toaster`.

```
app/
  layout.tsx              Root layout: Inter font, Providers, Toaster
  page.tsx                Root redirect: authenticated -> /projects, anonymous -> /landing
  error.tsx               Global error boundary
  not-found.tsx           404 page
  globals.css             Tailwind theme tokens + base styles
  robots.ts               robots.txt generation
  sitemap.ts              sitemap.xml generation

  (auth)/                 Auth route group (unauthenticated users only)
    layout.tsx            Server-side guard: redirects to /projects if session exists
    login/page.tsx
    register/page.tsx
    reset-password/page.tsx

  (dashboard)/            Authenticated dashboard route group
    layout.tsx            Server-side guard: redirects to /login if no session
    loading.tsx           Skeleton fallback during RSC streaming
    projects/page.tsx     Project list
    project/[id]/
      loading.tsx
      build/              Node tree editor
      inspect/            Interaction analysis
        compare/          Scenario comparison sub-route
      simulate/           Monte Carlo simulation runner
      scenario/           Scenario management grid
      waterfall/          Waterfall chart visualization

  (admin)/                Admin-only route group
    layout.tsx            Double guard: requires session AND isAdmin flag
    admin/
      dashboard/page.tsx
      users/page.tsx
      users/[id]/page.tsx
      projects/page.tsx
      projects/[id]/
      simulations/page.tsx
      database/page.tsx

  (marketing)/            Public marketing pages (no auth required)
    layout.tsx            MarketingNav + MarketingFooter chrome
    landing/page.tsx
    distribuciones-estadisticas/
    escenarios/
    modelizacion-financiera/
    simulacion-montecarlo/
    value-tree/

  api/                    API route handlers (see API Routes section)
```

### Layout Hierarchy

1. **Root layout** -- `<html>` + `<body>` + `<Providers>` (tRPC/React Query) + `<Toaster>`
2. **Auth layout** -- centered card on `bg-[#c8ccd0]`, inverse guard (redirect if logged in)
3. **Dashboard layout** -- `flex h-screen bg-[#e4e5e9]` with `<Sidebar>` + main content area (`rounded-3xl bg-white/70 backdrop-blur-sm`) + `<ZtrisChatDrawer>`
4. **Admin layout** -- `flex h-screen` with `<Sidebar isAdmin>`, requires admin privileges
5. **Marketing layout** -- `<MarketingNav>` + content + `<MarketingFooter>`, white background

---

## Page Inventory

### Dashboard Pages

| Route | Page | Purpose |
|-------|------|---------|
| `/projects` | Project list | CRUD operations on projects, create-project dialog, project cards |
| `/project/[id]/build` | Build | React Flow canvas for the node tree. Node form dialog for creating/editing CONSTANT and VARIABLE nodes. Formula builder. Variables table. Branch visibility toggles. CSV import/export. |
| `/project/[id]/inspect` | Inspect | Interaction analysis: impact bar chart, impact cards, impact table, inline waterfall, tier-0 overview chart. Decomposes multiply/divide relationships. |
| `/project/[id]/inspect/compare` | Compare | Side-by-side scenario comparison within the inspect context |
| `/project/[id]/simulate` | Simulate | Monte Carlo simulation runner. Configuration panel (steps, active nodes, scenery, year). Real-time SSE progress. Results panel with histogram, percentile table, CSV export. Node values modal. |
| `/project/[id]/scenario` | Scenario | Editable scenario grid (scenery comparison table). Sensitivity grid. Constants modal for bulk constant editing. |
| `/project/[id]/waterfall` | Waterfall | Waterfall chart (visx-based) for visualizing value decomposition across nodes |

### Admin Pages

| Route | Purpose |
|-------|---------|
| `/admin/dashboard` | System overview: user counts, project counts, simulation stats |
| `/admin/users` | User management list |
| `/admin/users/[id]` | Individual user detail/edit |
| `/admin/projects` | All projects across users |
| `/admin/simulations` | Simulation job monitoring |
| `/admin/database` | Database inspection tools |

### Marketing Pages

| Route | Purpose |
|-------|---------|
| `/landing` | Main landing page |
| `/distribuciones-estadisticas` | Statistical distributions educational content |
| `/escenarios` | Scenario analysis educational content |
| `/modelizacion-financiera` | Financial modeling educational content |
| `/simulacion-montecarlo` | Monte Carlo simulation educational content |
| `/value-tree` | Value tree educational content |

Each marketing page has a `content.tsx` (article body) and an `opengraph-image.tsx` (dynamic OG image generation).

### Auth Pages

| Route | Purpose |
|-------|---------|
| `/login` | Email/password login form |
| `/register` | User registration form |
| `/reset-password` | Password reset flow |

---

## Component Hierarchy

```
src/components/
  providers.tsx               tRPC + React Query provider wrapper

  layout/
    sidebar.tsx               Icon-only sidebar (desktop) + drawer sidebar (mobile).
                              Three sections: main nav, project nav (build/inspect/
                              simulate/scenario/waterfall), admin nav.
                              Persists current project ID in localStorage.
    header.tsx                Page header component

  node/
    financial-node.tsx        React Flow custom node renderer (270deg rotated thumbnails)
    node-form-dialog.tsx      Full node create/edit dialog (type, name, formula, distribution)
    node-form-fields.tsx      Form field components for node editing
    formula-builder.tsx       Visual formula editor (token-based, references other nodes)
    constant-value-editor.tsx Per-year constant value editor
    all-years-modal.tsx       Modal for viewing/editing all years at once

  scenery/
    scenery-table.tsx         Editable table of scenery values
    unite-modal.tsx           Unite (combined scenery) modal
    unite-chart.tsx           Chart within unite modal
    unite-controls.tsx        Controls for unite modal
    unite-scenery-form.tsx    Form for unite scenery configuration
    growth-controls.tsx       Growth rate controls for scenery values
    dynamic-year-formula-popover.tsx  Popover for dynamic year formulas

  simulation/
    shape-modal.tsx           Distribution shape preview modal
    simulation-shape-modal.tsx  Distribution shape selection for simulation config

  shared/
    distribution-chart.tsx    Reusable distribution visualization chart
    information-modal.tsx     Generic information/help modal
    confirm-dialog.tsx        Reusable confirmation dialog

  charts/
    visx-waterfall.tsx        Visx-based waterfall chart component

  project/
    create-project-dialog.tsx Dialog for creating new projects

  auth/
    auth-card.tsx             Styled card wrapper for auth forms

  marketing/
    marketing-nav.tsx         Marketing site navigation bar
    marketing-footer.tsx      Marketing site footer
    section.tsx               Reusable marketing page section wrapper

  education/
    education-button.tsx      Trigger button for education drawer
    education-drawer.tsx      Slide-out drawer with educational content
    markdown-renderer.tsx     Markdown rendering for education content

  chat/
    ZtrisChatDrawer.tsx       AI chat drawer (uses Vercel AI SDK)
    artifacts/                Chat artifact rendering components

  inspect/
    (co-located in app/(dashboard)/project/[id]/inspect/)
    ImpactBarChart.tsx        Bar chart for impact analysis
    ImpactCards.tsx           Summary cards for impact values
    ImpactTable.tsx           Detailed impact data table
    InlineWaterfall.tsx       Inline waterfall sub-chart
    Tier0OverviewChart.tsx    Overview chart for tier-0 nodes
    ScenarioCard.tsx          Scenario comparison card

  scenario/
    (co-located in app/(dashboard)/project/[id]/scenario/)
    SensitivityGrid.tsx       Sensitivity analysis grid
    ConstantsModal.tsx        Bulk constant editing modal

  simulate/
    (co-located in app/(dashboard)/project/[id]/simulate/)
    SimulationConfigPanel.tsx  Simulation parameter configuration
    SimulationResultsPanel.tsx Results display (histogram, percentiles)
    NodeValuesModal.tsx        Modal showing node values for a simulation run

  build/
    (co-located in app/(dashboard)/project/[id]/build/)
    BuildCanvas.tsx            React Flow canvas wrapper
    BuildToolbar.tsx           Toolbar for build page actions
    VariablesTable.tsx         Tabular view of variable nodes
    BranchVisibilityModal.tsx  Toggle visibility of tree branches

  ui/
    button.tsx                CVA-based button with variants
    card.tsx                  Card container
    dialog.tsx                Dialog/modal (Radix-style)
    input.tsx                 Text input
    label.tsx                 Form label
    skeleton.tsx              Loading skeleton placeholder
    spotlight.tsx             Spotlight/search overlay
    text-rotate.tsx           Animated text rotation effect
    tilt.tsx                  3D tilt interaction effect
```

---

## Custom Hooks

Located in `src/hooks/`:

| Hook | Purpose |
|------|---------|
| `use-node-form.ts` | Form state management for node create/edit operations |
| `use-simulation.ts` | Simulation execution state, SSE progress tracking, result fetching |
| `use-impact-analysis.ts` | Impact analysis computations for the inspect page |
| `use-scenario-analysis.ts` | Scenario comparison logic |
| `use-tree-layout.ts` | React Flow tree layout computation (node positioning) |
| `use-thumbnail-capture.ts` | html-to-image based node thumbnail capture |
| `use-unite-modal.ts` | Unite modal open/close state and data flow |

---

## State Management

The application uses **tRPC with React Query** as its primary state management strategy. There is no global state store (no Redux, Zustand, or Jotai).

### tRPC Client Setup

```
src/lib/trpc-client.ts    Client-side: createTRPCReact<AppRouter> with httpBatchLink to /api/trpc
src/lib/trpc-server.ts    Server-side: createCallerFactory for RSC data fetching
src/components/providers.tsx  Wraps app with trpc.Provider + QueryClientProvider
```

**React Query configuration:**
- `staleTime`: 30 seconds
- `refetchOnWindowFocus`: disabled

### Data Flow Pattern

1. **Server Components** use `createServerCaller()` from `trpc-server.ts` to fetch initial data during RSC rendering.
2. **Client Components** use `trpc.routerName.procedureName.useQuery()` / `.useMutation()` hooks for interactive data operations.
3. **Cache invalidation** is done via `trpc.useUtils()` to invalidate specific query keys after mutations.

### Local State

- **React `useState`/`useReducer`** for form state, UI toggles, and transient interaction state.
- **`localStorage`** for persisting the current project ID across navigation (`ztris-current-project` key in the sidebar).
- **URL search params** for passing context between pages (e.g., inspect to waterfall navigation).

---

## Authentication Flow

Authentication is implemented with JWT tokens via the `jose` library, stored in httpOnly cookies.

### Token Mechanics

- **Token name:** `ztris-token`
- **Algorithm:** HS256
- **Expiration:** 7 days
- **Secret:** `AUTH_SECRET` environment variable (required in production, falls back to `dev-secret` in development)
- **Cookie flags:** `httpOnly`, `secure` (production only), `sameSite: lax`, `path: /`

### Auth Functions (`src/lib/auth.ts`)

| Function | Purpose |
|----------|---------|
| `createToken(user)` | Signs a JWT with `userId`, `email`, `isAdmin` |
| `verifyToken(token)` | Verifies and decodes JWT, returns `SessionPayload` or null |
| `getSession()` | Reads cookie, verifies token, fetches full `User` from database, checks `isEnabled` |
| `setSessionCookie(token)` | Sets the httpOnly cookie |
| `clearSessionCookie()` | Deletes the cookie |

### Route Protection

Protection is enforced at the **layout level** using server-side `getSession()` checks:

- **`(auth)/layout.tsx`** -- Inverse guard. If a session exists, redirect to `/projects`. Prevents authenticated users from seeing login/register.
- **`(dashboard)/layout.tsx`** -- Forward guard. If no session, redirect to `/login`.
- **`(admin)/layout.tsx`** -- Double guard. Requires both a valid session AND `user.isAdmin === true`. Non-admins are redirected to `/projects`.
- **`(marketing)/layout.tsx`** -- No auth check. Publicly accessible.
- **tRPC procedures** -- Server-side `protectedProcedure` checks JWT in the tRPC context for all mutation and sensitive query operations.

### Login/Logout

- Login: `POST /api/auth/login` -- validates credentials, sets cookie, returns user data.
- Logout: `POST /api/auth/logout` -- clears cookie. Client-side redirect to `/login`.
- Registration requires email verification before login is permitted.

---

## API Routes

Located in `src/app/api/`:

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/trpc/[...trpc]` | ALL | tRPC request handler (`fetchRequestHandler`). All tRPC routers are mounted here. |
| `/api/auth/[...all]` | ALL | Auth endpoints: login, register, logout |
| `/api/sse/simulation/[jobId]` | GET | Server-Sent Events stream for real-time simulation progress |
| `/api/chat` | POST | AI chat endpoint (Vercel AI SDK + OpenRouter) |
| `/api/generate-cover` | POST | Project cover image generation |
| `/api/panel` | GET/POST | Admin panel data endpoint |

---

## Configuration

### next.config.ts

```typescript
{
  output: "standalone",                                    // Docker-optimized output
  transpilePackages: ["@ztris/db", "@ztris/trpc", "@ztris/shared"],  // Monorepo packages
  serverExternalPackages: ["@prisma/client", "bullmq"],    // Excluded from client bundle
  turbopack: {
    root: path.resolve(__dirname, "../.."),                 // Monorepo root for Turbopack
    resolveAlias: { "@core": "src/visx/core" },            // Visx chart library alias
  },
  headers: {
    // Security headers on all routes:
    // X-Frame-Options: DENY
    // X-Content-Type-Options: nosniff
    // Referrer-Policy: strict-origin-when-cross-origin
    // X-DNS-Prefetch-Control: off
    // Permissions-Policy: camera=(), microphone=(), geolocation=()
    // Content-Security-Policy: restrictive policy allowing self + S3 images
  }
}
```

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "module": "esnext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "paths": {
      "@/*": ["./src/*"],
      "@core/*": ["./src/visx/core/*"],
      "@ztris/db": ["../../packages/db/src"],
      "@ztris/trpc": ["../../packages/trpc/src"],
      "@ztris/shared": ["../../packages/shared/src"]
    }
  }
}
```

Path aliases:
- `@/*` -- resolves to `src/*` (standard Next.js convention)
- `@core/*` -- resolves to `src/visx/core/*` (visx chart library internals)
- `@ztris/db`, `@ztris/trpc`, `@ztris/shared` -- resolve to monorepo package source directories (not `dist/`), enabling Next.js to transpile them directly

### Environment

The `.env` file lives at the monorepo root (`v2/.env`) and is symlinked to `apps/web/.env`. Key variables:

- `AUTH_SECRET` -- JWT signing secret
- `DATABASE_URL` -- Postgres connection string
- `REDIS_URL` -- Redis/Dragonfly connection for BullMQ
- `S3_ENDPOINT`, `S3_BUCKET` -- Object storage for cover images

---

## Styling

### Tailwind CSS v4

The project uses Tailwind CSS v4 with `@tailwindcss/postcss`. Theme tokens are defined in `globals.css` via the `@theme` directive:

**Color palette (neutral-first design):**

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | `#171717` | Action buttons, active states (dark neutral) |
| `--color-primary-foreground` | `#ffffff` | Text on primary surfaces |
| `--color-background` | `#ffffff` | Page background |
| `--color-foreground` | `#0a0a0a` | Primary text |
| `--color-muted` | `#f5f5f5` | Muted backgrounds |
| `--color-border` | `#e5e5e5` | Borders and dividers |
| `--color-positive` | `#3a9a6e` | Positive/success indicators |
| `--color-negative` | `#E07070` | Negative/error indicators |
| `--color-warning` | `#D4A340` | Warning indicators |
| `--color-brand` | `#14b8a6` | Brand teal (charts and data visualization only) |

**Extended palette (`src/lib/ztris-palette.ts`):**

The `ztris` object provides a full teal scale (50-900), semantic colors with light variants, chart-specific tokens (bar fill, gradients, edge strokes, P50 markers, glow shadows), and a 7-color simulation run palette.

**Utility classes:**
- `cn()` from `src/lib/utils.ts` -- `clsx` + `tailwind-merge` for conditional class composition
- `.backdrop-modal` -- blurred modal backdrop (`backdrop-blur-[10px] bg-black/45`)

**Radius scale:** `sm` (0.25rem), `md` (0.375rem), `lg` (0.75rem), `xl` (1rem). The sidebar and main content area use `rounded-2xl`/`rounded-3xl` for a soft, modern look.

### Framer Motion

Animation presets are centralized in `src/lib/motion.ts`:

| Preset | Effect |
|--------|--------|
| `spring.default` | Standard spring (stiffness: 200, damping: 24) |
| `spring.snappy` | Fast spring (stiffness: 400, damping: 30) |
| `spring.gentle` | Slow spring (stiffness: 120, damping: 20) |
| `spring.bouncy` | Bouncy spring (stiffness: 300, damping: 15) |
| `fadeIn` | Opacity 0 to 1 |
| `fadeUp` | Opacity + translate Y (12px up) |
| `fadeDown` | Opacity + translate Y (12px down) |
| `scaleFade` | Opacity + scale (0.95 to 1) |
| `slideLeft` | Full-width slide from left |
| `slideRight` | Slide from right (16px) |
| `staggerContainer()` | Parent orchestrator with configurable stagger delay |
| `staggerItem` | Child variant for staggered lists |
| `tableRowStagger` | Row-level stagger for tabular data |
| `breathingDot` | Infinite pulse animation for status indicators |

CSS transition helpers (`cssTransition.fast/normal/slow`) are also available for non-Framer contexts using `cubic-bezier(0.22, 1, 0.36, 1)` easing.

### Icons

Lucide React is used for all UI icons. The sidebar defines the icon mapping for navigation items (FolderKanban, Hammer, Search, Play, Grid3X3, TrendingDown, etc.).

---

## Visx Chart Library

Located in `src/visx/`, this is a ported chart system originally from an Astro/Vite project. It provides reusable, composable chart primitives built on top of the `@visx/*` family of packages.

```
src/visx/
  core/           Core chart infrastructure
    hooks/        Chart interaction hooks
    prebuilt/     Pre-configured chart components
      renderers/  Render strategies for different chart types
    theme/        Chart theming system
    components/   Low-level chart building blocks
    annotations/  Chart annotations (labels, markers)
    axes/         Axis components
    card/         Chart card wrapper
    data/         Data transformation utilities
    export/       Chart export (image capture)
    motion/       Chart animation primitives
    registry/     Chart type registry
    templates/    Chart layout templates
    types/        TypeScript type definitions
    utils/        Chart utility functions
  charts/         High-level chart implementations
  waterfall-demo/ Waterfall chart demo/reference
```

The `@core/*` path alias resolves to `src/visx/core/*` in both `tsconfig.json` and `next.config.ts` (Turbopack `resolveAlias`).

Note: Some files within visx use `import.meta.glob` (a Vite-only API) and carry `@ts-nocheck` directives. These are not part of the core Ztris business logic.

---

## Lib Utilities

Located in `src/lib/`:

| File | Purpose |
|------|---------|
| `auth.ts` | JWT token creation, verification, session management (see Authentication Flow) |
| `trpc-client.ts` | Client-side tRPC setup with `httpBatchLink` to `/api/trpc` |
| `trpc-server.ts` | Server-side tRPC caller factory for RSC data fetching |
| `utils.ts` | `cn()` utility (clsx + tailwind-merge) |
| `motion.ts` | Framer Motion animation presets and spring configurations |
| `ztris-palette.ts` | Centralized color palette with teal scale, semantic colors, chart tokens |
| `export-csv.ts` | CSV export utility (semicolon-delimited, for European locale compatibility) |

---

## Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `next` | ^16.1.6 | App framework (App Router, RSC, Turbopack) |
| `react` | ^19.2.4 | UI library |
| `@trpc/react-query` | ^11.0.0 | Type-safe API client |
| `@tanstack/react-query` | ^5.62.0 | Server state management |
| `@xyflow/react` | ^12.4.0 | React Flow for node tree visualization |
| `framer-motion` | ^12.34.3 | Animations and transitions |
| `@visx/*` | ^3.12.0 | Low-level chart primitives |
| `jose` | ^5.9.0 | JWT signing and verification |
| `zod` | ^3.24.0 | Runtime schema validation |
| `sonner` | ^1.7.0 | Toast notifications |
| `lucide-react` | ^0.468.0 | Icon library |
| `ai` | ^6.0.97 | Vercel AI SDK for chat features |
| `html-to-image` | ^1.11.13 | Node thumbnail capture |
| `xlsx` | ^0.18.5 | Excel import/export |
| `pptxgenjs` | ^4.0.1 | PowerPoint export |
| `mathjs` | ^13.2.0 | Formula expression evaluation |
| `tailwindcss` | ^4.0.0 | Utility-first CSS |
| `class-variance-authority` | ^0.7.1 | Component variant system |
