# Ztris V2 — LLM Guide

## Architecture

Turborepo monorepo, all TypeScript.

```
v2/
  apps/web/           — Next.js 15 App Router (dashboard + API)
  packages/db/        — Prisma schema + generated client
  packages/shared/    — Formula engine, distributions, simulation engine, Zod schemas
  packages/trpc/      — tRPC routers (auth, project, node, scenery, formula, simulation, admin)
  packages/worker/    — BullMQ worker for Monte Carlo simulations
```

## Commands

```sh
pnpm dev              # Start all dev servers
pnpm build            # Build all packages (turbo, deps first)
pnpm db:generate      # Regenerate Prisma client after schema changes
pnpm db:push          # Push schema to Postgres (no migration)
pnpm db:seed          # Seed demo data
pnpm db:studio        # Prisma Studio GUI
pnpm test             # Run vitest (watch mode)
pnpm test:run         # Run tests once
```

## Build Order

`@ztris/db` → `@ztris/shared` → `@ztris/trpc` + `@ztris/worker` → `@ztris/web`

Each package tsconfig overrides `paths: {}` so `tsc` resolves `@ztris/*` via node_modules (dist/), not source. The web app uses `transpilePackages` and its own tsconfig paths pointing to source for Next.js bundling.

## Data Model (Prisma)

All models use **UUID primary keys** (`String @id @default(uuid())`).

- **User**: email (unique), bcrypt password, emailVerified, isAdmin, isEnabled
- **Project**: `slug` (unique, human-readable URL identifier), yearFrom/yearTo, `sceneryNames` (JSON string[]), `position` (JSON), zoom
- **Node**: type `CONSTANT | VARIABLE`, parentNodeId (tree), `formula` (JSON string[] — UUIDs for node refs, single chars for operators), `newFormula` (JSON CalcItem[]), `distributionShape` (JSON)
- **Scenery**: per-node scenario; `years` (JSON `{year: value}`), `dynamicYears` (JSON)
- **Simulation**: `slug` (unique), `samples`, `csvData`, `chartImage`, `operationData` (all JSON), status

**JSON fields** are typed `Json` in Prisma. Cast them with the typed wrappers in `@ztris/shared` (see typed-prisma.ts).

**Slugs**: Projects and simulations have human-readable slugs for URLs (`my-project-a1b2c3d4`). Generated via `generateSlug(name, uuid)` from `@ztris/shared`. Frontend routes use `[slug]` param with `getBySlug` tRPC procedures.

## Auth

- JWT via `jose`, stored in cookie `ztris-token`
- Login requires email verification
- API auth routes: `/api/auth/{login,register,logout}`
- tRPC auth: `protectedProcedure` checks JWT in context
- Admin user: `miguel@anlak.es`

## tRPC

- Mounted at `/api/trpc/[trpc]` via `fetchRequestHandler`
- Routers: `auth`, `project`, `node`, `scenery`, `formula`, `simulation`, `admin`
- Client: `@/lib/trpc-client` (React Query provider)

## Formula System

Formulas are `string[]` token arrays where UUIDs are node ID references and single characters are operators (+, -, *, /, (, )). Use `isNodeRef(token)` from `@ztris/shared` to distinguish node refs from operators.

**Exception**: `DynamicYearFormulaPart.formula` uses `(number | string)[]` where numbers 1-4 are special constants (node growth %, project growth %, default year value, previous year value).

- `buildNodeMap(nodes)` → `Map<string, NodeWithSceneries>`
- `resolveFormulaValue(formula, nodeMap, scenery, year)` → number (recursive, handles CONSTANT refs + VARIABLE refs)
- `computeCalculatedValues(nodes, sceneryNames, yearRange)` → calculated values for all VARIABLE nodes
- `evaluateExpression(expr: string)` → number (mathjs-based, handles null tokens)

## Simulation

Monte Carlo via BullMQ worker. Config: `{ projectId, steps, activeNodeIds, sceneryName, year }`.

- Worker at `packages/worker/src/simulation.processor.ts`
- SSE progress at `/api/sse/simulation/[jobId]`
- Results: `{ samples, csvData, percentiles, executionTime }`
- 11 distributions: Normal, Uniform, Triangular, PERT, Lognormal, Exponential, Poisson, Binomial, Geometric, Beta, Custom

## Key Patterns

### Node Types
- `CONSTANT`: value from scenery `years[year]` directly
- `VARIABLE`: value computed from `formula` referencing other nodes

### Pages (App Router)
All under `app/(dashboard)/project/[slug]/`:
- `build/` — React Flow tree + node form dialog + CSV import/export
- `simulate/` — Run simulations, histogram + percentile table
- `simulate/[simSlug]/` — Individual simulation detail view
- `inspect/` — Interaction analysis (multiply/divide decomposition)
- `waterfall/` — Plotly waterfall chart
- `scenario/` — Scenery comparison table with editable values
- `strategy/` — Strategy profiles with overrides

### Visx Chart Library
`apps/web/src/visx/` — Ported from Astro/Vite project. Uses `import.meta.glob` (Vite-only), files with this pattern have `@ts-nocheck`. Not part of ztris core business logic.

## Gotchas

- `.env` lives at `v2/` root, symlinked to `apps/web/.env`
- Prisma JSON fields need explicit casts (`as any`) for mutations — Prisma's `InputJsonValue` is stricter than Zod output types
- `OPERATOR_LABELS` webpack warning is cosmetic (barrel re-export issue with `transpilePackages`), doesn't affect runtime
- `packages/*/dist/` must exist before `trpc`/`worker` can build (run `pnpm build` from root)
- React Flow nodes use 270-degree CSS rotation for thumbnails


<claude-mem-context>
# Recent Activity

<!-- This section is auto-generated by claude-mem. Edit content outside the tags. -->

*No recent activity*
</claude-mem-context>