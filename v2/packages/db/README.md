# @ztris/db

Prisma schema, generated client, and seed script for the Ztris v2 PostgreSQL database.

## Package exports

```ts
import { prisma, PrismaClient, NodeType } from "@ztris/db";
```

`src/index.ts` re-exports everything from `@prisma/client` and provides a singleton `prisma` instance with global-cache semantics (avoids multiple clients in Next.js hot reload).

---

## Data model

### ER diagram (text)

```
User 1──* Project 1──* Node 1──* Scenery
  |                      |  \
  |                      |   self-ref (parent/child tree)
  |                      |
  *──* UserLogin         *──* Simulation

PasswordResetToken (standalone, keyed by email)
```

### Tables

#### `users`

| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| name | text | |
| email | text | unique |
| password | text | bcrypt hash |
| is_admin | bool | default false |
| is_enabled | bool | default true |
| email_verified_at | timestamp? | null until verified |
| email_verification_code | text? | one-time code |
| phone | text? | |
| last_login_at | timestamp? | |

Relations: `projects` (1:N), `logins` (1:N via UserLogin).

#### `user_logins`

| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| user_id | int FK -> users | cascade delete |
| login_time | timestamp | default now() |

Indexes: `(user_id)`, `(user_id, login_time)`.

#### `projects`

| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| user_id | int FK -> users | cascade delete |
| name | text | |
| year_from | int | start of year range |
| year_to | int | end of year range |
| scenery_names | Json | `string[]` -- see below |
| position | Json? | node layout positions -- see below |
| zoom | float? | default 1.0, React Flow viewport zoom |
| default_year | int? | base year for growth calculations |
| line_color | text? | |
| default_growth | int? | |
| default_growth_percentage | float? | |
| thumb | text? | base64 data URI for project thumbnail |
| status | int | default 1 (active) |

Relations: `nodes` (1:N), `simulations` (1:N).
Index: `(user_id)`.

#### `nodes`

| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| project_id | int FK -> projects | cascade delete |
| parent_node_id | int? FK -> nodes | self-ref, set null on delete |
| tier | int | 0 = root, 1+ = children |
| name | text | |
| description | text? | |
| type | enum NodeType | `CONSTANT` or `VARIABLE` |
| distribution_shape | Json? | see below |
| unit | text? | default value as string (e.g. "1000", "5%") |
| formula | Json? | see below |
| new_formula | Json? | see below |
| hidden_table | bool | default false, hide from scenario table |
| hidden_node | bool | default false, hide from React Flow canvas |
| status | int | default 1 (active) |
| default_year | int? | inherited from project on create |
| line_color | text? | |
| default_growth | int? | |
| default_growth_percentage | float? | |

Relations: `parentNode`/`childNodes` (self-referential tree via `NodeHierarchy`), `sceneries` (1:N).
Indexes: `(project_id)`, `(parent_node_id)`, `(project_id, tier)`.

#### `sceneries`

| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| node_id | int FK -> nodes | cascade delete |
| name | text | matches one of the project's scenery names |
| years | Json | see below |
| dynamic_years | Json? | see below |
| status | int | default 1 (active) |

Index: `(node_id)`.

#### `simulations`

| Column | Type | Notes |
|--------|------|-------|
| id | serial PK | |
| project_id | int FK -> projects | cascade delete |
| name | text? | |
| description | text? | |
| steps | int? | number of Monte Carlo iterations |
| color | text? | chart color |
| nodes | Json? | see below |
| samples | Json? | see below |
| chart_image | text? | base64 data URI of histogram capture |
| csv_data | Json? | see below |
| operation_data | Json? | see below |
| execution_time | float? | seconds |
| progress | int | 0-100, updated during BullMQ job |
| status | text | "idle", "running", "completed", "failed" |

Indexes: `(project_id)`, `(project_id, status)`, `(created_at)`.

#### `password_reset_tokens`

| Column | Type | Notes |
|--------|------|-------|
| email | text PK | one token per email |
| token | text | hashed reset code |
| expires_at | timestamp | |

---

## JSON field types

Every `Json` column in Prisma is typed as `JsonValue` (effectively `unknown`). The actual shapes are documented below with their corresponding TypeScript interfaces from `@ztris/shared`.

### `Project.sceneryNames`

```ts
// string[]
// Example: ["Base", "Optimistic", "Pessimistic"]
```

Array of scenario names. Each name corresponds to a `Scenery.name` value across all nodes in the project. Default: `[]`.

### `Project.position`

```ts
// Record<string, { x: number; y: number }> | null
// Example: { "42": { x: 100, y: 200 }, "43": { x: 300, y: 200 } }
```

Maps node ID (as string key) to `{x, y}` coordinates for the React Flow canvas. Accumulated on drag (merged, not overwritten). Null when no positions have been saved.

### `Node.formula`

```ts
// Formula = (number | string)[] | null
// Example: [12, "+", 13]  -- means: node #12 + node #13
```

Token array representing a mathematical expression. Numbers are node IDs (references to other nodes). Strings are operators (`+`, `-`, `*`, `/`, `(`, `)`, `?`, `:`, comparison operators). Used by the simulation engine to recursively compute VARIABLE node values. Null for CONSTANT nodes or nodes without a formula.

### `Node.newFormula`

```ts
// CalcItem[] | null
// Interface CalcItem { name: string; operator: boolean; id?: number | string; img?: string }
// Example: [{ name: "Product Sales", operator: false, id: 12 }, { name: "+", operator: true }, ...]
```

UI-level formula representation with display names and operator flags. Parallel to `formula` but designed for rendering the formula builder component. The `id` field references a node ID (for operands) or is absent (for operators).

### `Node.distributionShape`

```ts
// DistributionShape[] | null
// Interface DistributionShape {
//   name: string;           // "Normal", "Uniform", "Triangular", "Lognormal", "Exponential",
//                           // "Poisson", "Binomial", "Geometric", "Beta", "Weibull", "Custom"
//   mean?: number | string;
//   stDev?: number | string;
//   min?: number | string;
//   max?: number | string;
//   mode?: number | string;
//   rate?: number | string;
//   lambda?: number | string;
//   trials?: number | string;
//   probability?: number | string;
//   alpha?: number | string;
//   beta?: number | string;
//   form?: number | string;
//   scale?: number | string;
//   population?: number | string;
//   success?: number | string;
//   type?: string;           // "static" or absent
//   [key: string]: unknown;  // extensible
// }
// Example: [{ name: "Normal", mean: 1000, stDev: 100 }]
```

Array (typically length 1) describing the probability distribution for Monte Carlo sampling. Only used for CONSTANT nodes that are marked as "active" during simulation. Parameters vary by distribution type -- only the relevant fields are populated.

### `Scenery.years`

```ts
// Record<string, number>
// Example: { "2024": 1000, "2025": 1050, "2026": 1102.5 }
```

Maps year (as string key) to a numeric value for that scenario-node combination. Keys span the project's `yearFrom..yearTo` range.

### `Scenery.dynamicYears`

```ts
// DynamicYear[] | null
// Interface DynamicYear {
//   year: number;
//   formula: DynamicYearFormulaPart[];
// }
// Interface DynamicYearFormulaPart {
//   formula: (number | string)[];
//   showFormula?: CalcItem[];  // optional UI display version
// }
// Example: [{ year: 2025, formula: [{ formula: [12, "*", 1.05] }] }]
```

Per-year formulas that compute a year's value dynamically instead of using the static value from `years`. Only populated for years after the `defaultYear`. Each entry's `formula` array contains one or more formula parts that reference node IDs and operators. Null or empty when all years use static values.

### `Simulation.nodes`

```ts
// number[] | null
// Example: [12, 13, 15]
```

Array of node IDs that were marked as "active" (stochastic) during the simulation run. Active CONSTANT nodes get sampled from their `distributionShape`; inactive ones use their deterministic `unit` value.

### `Simulation.samples`

```ts
// number[] | null
// Example: [1523.4, 1487.2, 1601.8, ...]  -- length equals steps
```

Raw Monte Carlo output: one computed tier-0 result per iteration. Length equals the `steps` count. Used to build histograms and compute percentiles.

### `Simulation.csvData`

```ts
// CsvDataRow[] | null
// Type CsvDataRow = Record<string, number>
// Example: [
//   { _iteration: 1, "Product Sales": 1023.5, "Service Fees": 487.2, "Total Revenue": 1510.7, _result: 1510.7 },
//   { _iteration: 2, ... },
//   ...
// ]
```

Per-iteration breakdown. Each row is a flat record mapping node names to their sampled/computed values for that iteration, plus `_iteration` (1-based index) and `_result` (final tier-0 value). Used for CSV export with semicolon delimiters (de-DE locale).

### `Simulation.operationData`

```ts
// Record<string, number> | number[] | null
```

This field serves two purposes depending on how it was written:

1. **From the BullMQ worker** (`simulation.processor.ts`): stored as `Record<string, number>` -- percentile keys to values:
   ```ts
   { "0": 1200.5, "10": 1350.2, "20": 1402.1, ..., "100": 1890.3 }
   ```

2. **From the tRPC `simulation.update` mutation**: stored as `number[]` -- ordered percentile values at `[0, 10, 20, ..., 100]`:
   ```ts
   [1200.5, 1350.2, 1402.1, ..., 1890.3]
   ```

Both represent the same 11 percentile breakpoints (0th through 100th in steps of 10). The frontend handles both shapes.

---

## Type casting patterns

Prisma types all `Json` columns as `Prisma.JsonValue` (essentially `unknown`). The codebase uses two approaches to recover type safety:

### 1. Inline `as` casts (in tRPC routers)

Used in router code where the cast is local and one-off:

```ts
const existingYears = (existingScenery.years as Record<string, number>) ?? {};
const currentNames = (project.sceneryNames as string[]) ?? [];
const samplesToUse = data.samples ?? (existing.samples as number[] | null) ?? [];
```

### 2. Shared typed wrappers (in `@ztris/shared/typed-prisma`)

Three functions centralize the casting logic:

```ts
import { typedProject, typedNodes, toProjectData } from "@ztris/shared";

// Cast project JSON fields (sceneryNames, position)
const project = typedProject(rawPrismaProject);
// project.sceneryNames: string[]
// project.position: Record<string, {x: number; y: number}> | null

// Cast node + scenery JSON fields (formula, distributionShape, years, dynamicYears)
const nodes: NodeWithSceneries[] = typedNodes(rawPrismaNodes);

// Extract the subset needed by formula/simulation engines
const projectData: ProjectData = toProjectData(rawPrismaProject);
```

The worker uses these wrappers:

```ts
const projectData = toProjectData(project);
const nodesData = typedNodes(project.nodes);
const result = runSimulation(config, nodesData, projectData, onProgress);
```

### 3. `as any` for mutations

Prisma's `InputJsonValue` is stricter than the Zod-validated types that come through tRPC. Mutations use `as any` to bridge the gap:

```ts
await tx.node.create({
  data: {
    distributionShape: distributionShape as any,
    formula: (input.formula ?? null) as any,
    newFormula: (input.newFormula ?? null) as any,
  },
});
```

This is safe because the data has already passed Zod validation in the tRPC input schema.

---

## Migration strategy

The project uses **`prisma db push`** (schema push) rather than Prisma Migrate for DDL changes. This is appropriate for the current stage of development where:

- There is a single production database
- Schema changes are additive (new columns/tables)
- No need for reversible migration history

### Commands

```sh
# Push schema changes to the database (no migration files)
pnpm db:push          # runs: dotenv -e ../../.env -- prisma db push

# Regenerate the Prisma client after schema changes
pnpm db:generate      # runs: dotenv -e ../../.env -- prisma generate

# Open Prisma Studio GUI
pnpm db:studio        # runs: dotenv -e ../../.env -- prisma studio

# Run migrations (alternative to push, not currently used in practice)
pnpm migrate          # runs: dotenv -e ../../.env -- prisma migrate dev
```

### prisma.config.ts

The `prisma.config.ts` at the package root uses the early-access `defineConfig` API:

```ts
export default defineConfig({
  earlyAccess: true,
  schema: path.join(__dirname, "prisma/schema.prisma"),
  datasource: { url: process.env.DATABASE_URL! },
  migrate: { url: process.env.DATABASE_URL! },
});
```

### Column naming convention

The schema uses `@map()` directives to convert camelCase Prisma model fields to snake_case database columns, and `@@map()` to set table names. This means:

- Prisma code uses `parentNodeId`, `yearFrom`, `createdAt`
- The database stores `parent_node_id`, `year_from`, `created_at`

---

## Seeding

```sh
pnpm db:seed    # runs: dotenv -e ../../.env -- tsx prisma/seed.ts
```

The seed script (`prisma/seed.ts`) creates:

1. **Admin user**: `miguel@anlak.es` / `admin123`, `isAdmin: true`, email pre-verified.
2. **Demo project**: "Demo Financial Model", years 2024-2028, three scenarios (Base, Optimistic, Pessimistic).
3. **Node tree**:
   - Tier 0: "Total Revenue" (VARIABLE, formula: `[productSales.id, "+", serviceFees.id]`)
   - Tier 1: "Product Sales" (CONSTANT, unit 1000, Normal distribution mean=1000 stDev=100)
   - Tier 1: "Service Fees" (CONSTANT, unit 500, Uniform distribution min=400 max=600)
4. **Sceneries**: 3 scenarios x 3 nodes = 9 scenery records, with year values scaled by multiplier (Optimistic: 1.1x, Pessimistic: 0.9x) and 5% annual growth.

The seed uses `upsert` for the admin user (idempotent) but `create` for the project (will duplicate on re-run).

---

## Key queries and access patterns

### Load a project with its full node tree

The most common query -- used by the build, scenario, inspect, and simulate pages. Filters to active records only (`status: 1`).

```ts
prisma.project.findFirst({
  where: { id: projectId, userId: user.id },
  include: {
    nodes: {
      where: { status: 1 },
      include: {
        sceneries: { where: { status: 1 } },
      },
      orderBy: { id: "asc" },
    },
  },
});
```

### Ownership guard

Every query that accesses a project or its children checks `userId` against the authenticated user. For child entities (nodes, sceneries, simulations), ownership is verified by joining up to the project:

```ts
// Direct project access
where: { id: projectId, userId: ctx.user.id }

// Node access (join through project)
const node = await prisma.node.findUnique({
  where: { id },
  include: { project: true },
});
if (!node || node.project.userId !== ctx.user.id) throw ...

// Scenery access (join through node -> project)
const scenery = await prisma.scenery.findUnique({
  where: { id },
  include: { node: { include: { project: true } } },
});
if (!scenery || scenery.node.project.userId !== ctx.user.id) throw ...
```

### Simulation workflow

1. **Create** simulation record with status `"idle"` (tRPC `simulation.create`)
2. **Enqueue** BullMQ job with `simulationId`, `projectId`, `steps`, `nodeIds`, `sceneryName`, `year`
3. **Worker** loads project + nodes using `typedNodes()` and `toProjectData()`, runs Monte Carlo, updates progress periodically
4. **Save results**: `samples`, `csvData`, `operationData` (percentiles), `executionTime`, status `"completed"`
5. **Frontend** polls via SSE at `/api/sse/simulation/[jobId]`

### Cascade deletes

Prisma `onDelete` rules handle cascading:

- Deleting a **User** cascades to all their Projects
- Deleting a **Project** cascades to all its Nodes and Simulations
- Deleting a **Node** cascades to all its Sceneries; child nodes get `parentNodeId` set to null (`SetNull`)
- No explicit orphan cleanup is needed -- Prisma handles it at the database level

### Transactional mutations

Multi-step mutations use `prisma.$transaction()` to ensure atomicity:

- `project.updateAll` -- updates year range, renames/creates/deletes sceneries across all nodes
- `node.create` -- creates node + all its sceneries in one transaction
- `node.saveUnit` -- updates unit and backfills scenery years if all were zero
- `scenery.create` -- propagates new scenery name to all nodes in the project
- `scenery.createNoPropagation` -- creates sceneries for specific nodes only (CONSTANT nodes from request data, VARIABLE nodes with defaults)

### Soft deletes

The codebase uses `status: 1` as the "active" flag. Queries consistently filter `where: { status: 1 }` for nodes and sceneries. There is no explicit soft-delete mechanism -- setting `status` to 0 effectively hides the record from all standard queries.

### Project export/import

- **Export** (`project.export`): flattens the project + nodes + sceneries into a JSON blob with snake_case keys for V1 compatibility
- **Import** (`project.import`): accepts either snake_case (V1) or camelCase (V2) keys, updates existing nodes by ID within a transaction
