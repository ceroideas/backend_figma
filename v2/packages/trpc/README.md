# @ztris/trpc

tRPC router layer for the Ztris V2 monorepo. Defines all backend procedures (queries and mutations) consumed by the Next.js 15 frontend via `@trpc/react-query`. Built on tRPC v11, Zod v3, and Prisma.

## Package dependencies

- `@trpc/server` ^11 -- router and procedure definitions
- `@ztris/db` -- Prisma client and generated types
- `@ztris/shared` -- Zod validation schemas, formula engine, simulation engine
- `bcryptjs` -- password hashing (12 rounds)
- `bullmq` -- declared but BullMQ enqueuing lives in `@ztris/worker`; the tRPC layer stores simulation records that the worker later processes
- `nodemailer` -- password-reset and email-verification emails
- `zod` -- input validation for every procedure

## Architecture overview

```
src/
  index.ts          -- appRouter composition, re-exports AppRouter type
  trpc.ts           -- initTRPC, middleware stack, procedure builders
  context.ts        -- Context / AuthedContext types
  email.ts          -- nodemailer transporter + email templates
  routers/
    auth.ts         -- registration, login, email verification, password reset
    project.ts      -- CRUD + import/export + position/zoom persistence
    node.ts         -- CRUD + unit propagation + visibility toggles
    scenery.ts      -- CRUD + cross-node propagation
    formula.ts      -- expression evaluation + full node calculation
    simulation.ts   -- CRUD + percentile computation
    admin.ts        -- user/project/simulation management, DB explorer, analytics
```

The `appRouter` is composed in `index.ts`:

```ts
export const appRouter = router({
  auth:       authRouter,
  project:    projectRouter,
  node:       nodeRouter,
  scenery:    sceneryRouter,
  formula:    formulaRouter,
  simulation: simulationRouter,
  admin:      adminRouter,
});
```

Mounted in the Next.js app at `/api/trpc/[trpc]` via `fetchRequestHandler`.

---

## Router catalog

### auth (7 public + 1 protected)

| Procedure | Type | Auth | Description |
|-----------|------|------|-------------|
| `register` | mutation | public | Create user with bcrypt hash, send verification email (auto-verifies in dev) |
| `login` | mutation | public | Validate credentials, check email verification + `isEnabled`, record login, return user payload for JWT signing |
| `verifyEmail` | mutation | public | Look up user by verification code, set `emailVerifiedAt` |
| `resendVerification` | mutation | public | Generate new md5 verification code, send email |
| `sendResetCode` | mutation | public | Generate 6-digit code, store in `password_reset_tokens` with 1h TTL, send email. Returns same shape on missing user to prevent enumeration |
| `checkResetCode` | mutation | public | Verify md5(code) matches, check token expiration |
| `resetPassword` | mutation | public | Verify email hash, check token expiration, bcrypt new password, clean up token |
| `me` | query | protected | Return current user profile |

### project (10 procedures, all protected)

| Procedure | Type | Description |
|-----------|------|-------------|
| `list` | query | All projects for current user, ordered by id desc |
| `getById` | query | Single project with active nodes and sceneries, computes `years` array |
| `create` | mutation | Create project from `createProjectSchema` |
| `update` | mutation | Partial update of project fields, handles base64 thumbnail |
| `updateAll` | mutation | Transactional update: adjusts scenery year ranges across all nodes, renames sceneries, updates project fields |
| `delete` | mutation | Delete project (Prisma cascade handles nodes/sceneries) |
| `savePosition` | mutation | Persist React Flow node positions as JSON |
| `saveZoom` | mutation | Persist React Flow viewport zoom level |
| `updateThumb` | mutation | Store base64 data:image thumbnail (max ~2MB) |
| `import` | mutation | Import project from JSON: update project fields + upsert nodes by ID |
| `export` | query | Export project as JSON with snake_case keys for V1 compatibility |

### node (7 procedures, all protected)

| Procedure | Type | Description |
|-----------|------|-------------|
| `getById` | query | Single node with project and active sceneries |
| `create` | mutation | Transactional: create node, compute default value from unit (handles % suffix), create scenery per project scenery name with dynamic_years template |
| `update` | mutation | Partial update of node fields |
| `delete` | mutation | Delete node (Prisma cascade handles children + sceneries) |
| `saveUnit` | mutation | Transactional: update node unit, backfill all-zero scenery years with new value |
| `setHiddenTable` | mutation | Toggle `hiddenTable` for array of node IDs |
| `setHiddenNode` | mutation | Toggle `hiddenNode` for array of node IDs |

### scenery (4 procedures, all protected)

| Procedure | Type | Description |
|-----------|------|-------------|
| `getById` | query | Single scenery with node and project |
| `create` | mutation | Transactional: create scenery across all project nodes (propagation), add name to `project.sceneryNames`, build dynamic_years template |
| `createNoPropagation` | mutation | Transactional: create scenery only for specified CONSTANT nodes + backfill VARIABLE nodes with defaults |
| `update` | mutation | Partial update of years, dynamicYears, status |

### formula (3 procedures, all protected)

| Procedure | Type | Description |
|-----------|------|-------------|
| `evaluate` | mutation | Evaluate single math expression via `evaluateExpression()` |
| `evaluateBatch` | mutation | Evaluate array of expressions in one call |
| `calculateNode` | query | Load all project nodes, build node map, compute calculated values for a VARIABLE node, resolve formula display |

### simulation (4 procedures, all protected)

| Procedure | Type | Description |
|-----------|------|-------------|
| `list` | query | All simulations for a project (excludes raw samples), ordered by id desc |
| `getById` | query | Single simulation with full data |
| `create` | mutation | Create simulation record in DB. Stores samples, csvData, chart image |
| `update` | mutation | Partial update; recomputes percentiles from samples via `simulationChart()` |
| `delete` | mutation | Delete simulation |

### admin (14 procedures, all admin-only)

| Procedure | Type | Description |
|-----------|------|-------------|
| `stats` | query | Aggregate counts: users, projects, simulations |
| `activeUsersPerDay` | query | Unique active users per day for a given month |
| `updatedProjectsPerDay` | query | Updated projects per day for a given month |
| `listTables` | query | List all public Postgres tables with row counts (raw SQL) |
| `queryTable` | query | Paginated row query against whitelisted tables (SQL injection safe) |
| `listUsers` | query | All non-admin users with formatted dates |
| `getUser` | query | User detail with projects and recent logins |
| `editUser` | query | User data for edit form |
| `updateUser` | mutation | Update user name, email, isAdmin, isEnabled (checks email uniqueness) |
| `deleteUser` | mutation | Delete user (Prisma cascade) |
| `listProjects` | query | All projects with owner info |
| `getProject` | query | Project detail with node/simulation counts |
| `editProject` | query | Project + all users (for owner reassignment) |
| `updateProject` | mutation | Reassign project to different user |
| `deleteProject` | mutation | Delete project (Prisma cascade) |
| `listSimulations` | query | All simulations with execution time formatting and CSV data size |
| `getSimulation` | query | Simulation detail with project info |
| `deleteSimulation` | mutation | Delete simulation |

---

## Auth flow

### Context creation

The `Context` type is defined in `context.ts`:

```ts
type Context = {
  prisma: PrismaClient;
  user: User | null;
};
```

JWT verification happens outside the tRPC layer, in the Next.js API route handler that creates the context. The `ztris-token` cookie is verified using `jose`, and the resulting `User` record (or `null`) is injected into the context before any procedure runs.

### Procedure tiers

Three procedure builders are exported from `trpc.ts`, each composing middleware in order:

```
publicProcedure    = procedure -> rateLimit -> logging
protectedProcedure = procedure -> rateLimit -> logging -> isAuthed
adminProcedure     = procedure -> rateLimit -> logging -> isAdmin
```

**`isAuthed` middleware**: Throws `UNAUTHORIZED` if `ctx.user` is null. Narrows the context type so downstream code has a non-null `user`.

**`isAdmin` middleware**: Throws `UNAUTHORIZED` if no user, `FORBIDDEN` if `user.isAdmin` is false.

### Rate limiting

An in-memory sliding-window rate limiter runs as the first middleware on every procedure:

| Category | Limit | Window |
|----------|-------|--------|
| Auth paths (`auth.login`, `auth.register`, `auth.sendResetCode`) | 5 requests | 60 seconds |
| All other mutations | 30 requests | 60 seconds |
| Queries | 60 requests | 60 seconds |

Keys are scoped per user ID (or `anon` for unauthenticated calls) plus the procedure path. Stale buckets are garbage-collected every 5 minutes.

### Logging middleware

Every tRPC call is logged with duration. Successful calls log at `debug` level; failures log at `error` level with the error code.

---

## Mutation patterns

### Ownership verification

Every mutation that operates on a resource follows the same pattern:

1. Load the resource from Prisma
2. Verify `userId` matches `ctx.user.id` (either directly or via a parent relation)
3. Throw `TRPCError({ code: "NOT_FOUND" })` if not found or not owned -- this intentionally hides the distinction between "does not exist" and "not yours"

Example from `project.update`:

```ts
const project = await ctx.prisma.project.findFirst({
  where: { id, userId: ctx.user.id },
});
if (!project) {
  throw new TRPCError({ code: "NOT_FOUND" });
}
```

For nested resources (nodes, sceneries, simulations), ownership is checked by joining through the parent:

```ts
const node = await ctx.prisma.node.findUnique({
  where: { id },
  include: { project: true },
});
if (!node || node.project.userId !== ctx.user.id) {
  throw new TRPCError({ code: "NOT_FOUND" });
}
```

### Transactional writes

Multi-step mutations use `prisma.$transaction()` with the interactive callback pattern:

```ts
return ctx.prisma.$transaction(async (tx) => {
  // all reads and writes use `tx` instead of `ctx.prisma`
  await tx.node.create({ ... });
  await tx.scenery.create({ ... });
  return tx.node.findUnique({ ... });
});
```

Used in: `project.updateAll`, `node.create`, `node.saveUnit`, `scenery.create`, `scenery.createNoPropagation`, `project.import`.

### Partial updates

Most update mutations build an `updateData` record conditionally:

```ts
const updateData: Record<string, unknown> = {};
if (data.name) updateData.name = data.name;
if (data.description) updateData.description = data.description;
// ...
return ctx.prisma.node.update({ where: { id }, data: updateData });
```

This mirrors the V1 Laravel pattern of `if ($r->name) $n->name = $r->name`.

### Cascade deletes

Delete operations rely on Prisma `onDelete: Cascade` referential actions. Deleting a project cascades to its nodes; deleting a node cascades to its children and sceneries. No manual cleanup is needed.

---

## Simulation execution model

The simulation system operates in two modes:

### Client-side execution (current primary path)

The `useSimulation` hook in the web app runs the Monte Carlo simulation entirely in the browser:

1. Calls `runSimulation()` from `@ztris/shared` with project data, steps, and active node IDs
2. Gets back `{ samples, csvData, percentiles, executionTime }`
3. Calls `simulation.create` (tRPC mutation) to persist the record
4. Calls `simulation.update` to store `operationData` (percentiles)

### Worker-based execution (BullMQ)

A BullMQ worker (`@ztris/worker`) processes jobs from the `"simulation"` queue:

1. The worker picks up a job with `{ simulationId, projectId, steps, nodeIds, sceneryName, year }`
2. Updates the simulation record to `status: "running"`
3. Loads the project and nodes from Prisma
4. Calls `runSimulation()` from `@ztris/shared` with a progress callback
5. The callback updates `job.progress()` and writes `progress` to the simulation record every 10%
6. On completion, stores `samples`, `csvData`, `operationData`, `executionTime`, sets `status: "completed"`
7. On failure, sets `status: "failed"`

### SSE progress tracking

An SSE endpoint at `/api/sse/simulation/[jobId]` polls the simulation record from the database every second and streams progress updates to the client. It authenticates via the `ztris-token` cookie and verifies ownership. Times out after 5 minutes.

---

## Input validation

### Shared Zod schemas

All input schemas are defined in `@ztris/shared` at `packages/shared/src/validation/schemas.ts` and imported by the routers. This ensures the same validation runs on both client and server.

Key schemas and their notable constraints:

| Schema | Notable validations |
|--------|-------------------|
| `registerSchema` | `name` 1-255 chars, `email` valid format, `password` min 8 chars |
| `loginSchema` | `email` valid format, `password` string |
| `createProjectSchema` | `name` min 1 char, `yearFrom`/`yearTo` integers, `sceneryNames` string array |
| `updateProjectSchema` | All fields optional except `id`, `thumb` max 2.8M chars with `data:image/` prefix validation |
| `createNodeSchema` | `type` enum `CONSTANT | VARIABLE`, `tier` integer, `distributionShape` validated against distribution config schema |
| `runSimulationSchema` | `steps` optional int, `nodes`/`nodeIds` as number arrays, `csvData` as array of string-keyed records |
| `updateAllProjectSchema` | `sceneriesData` array of `{ id, name }` for scenery renaming/reordering |
| `saveSceneryNoPropagationSchema` | `data` array of `{ nodeId, name, years }` |

### Typed sub-schemas

The validation layer uses typed sub-schemas instead of `z.any()`:

- **`formulaSchema`**: `Array<number | string>` -- node IDs and operator strings
- **`newFormulaSchema`**: `Array<{ name, operator, id?, img? }>` -- UI-level CalcItem representation
- **`distributionShapeSchema`**: Object with `name` plus optional distribution parameters (`mean`, `stDev`, `min`, `max`, `rate`, `lambda`, etc.), uses `.passthrough()` for forward compatibility
- **`dynamicYearsSchema`**: `Array<{ year: number, formula: mixed[] }>` for year-over-year formula templates
- **`positionSchema`**: `Record<string, { x, y }>` for React Flow node positions

### Inline validation

Some procedures define validation inline for simple cases:

```ts
.input(z.object({ id: z.number().int() }))
```

The admin router uses inline schemas for its own update operations rather than importing shared schemas, since admin mutations have different field shapes (e.g., `isAdmin` as `0|1` integer instead of boolean).

---

## Error handling

### TRPCError codes used

| Code | Usage |
|------|-------|
| `UNAUTHORIZED` | No JWT token, invalid token, wrong credentials |
| `FORBIDDEN` | Email not verified, account disabled, non-admin accessing admin routes |
| `NOT_FOUND` | Resource not found or not owned by current user |
| `CONFLICT` | Duplicate email on registration or admin user update |
| `BAD_REQUEST` | Empty input data, disallowed table name |
| `UNPROCESSABLE_CONTENT` | Invalid reset code, expired token |
| `TOO_MANY_REQUESTS` | Rate limit exceeded |

### Error masking

The system intentionally masks authorization failures as `NOT_FOUND` to prevent resource enumeration. The `sendResetCode` procedure returns the same response shape regardless of whether the email exists.

### Email failures

Email sending errors (verification, password reset) are caught and logged but do not fail the mutation. The user sees a success response even if the email fails to send:

```ts
await sendVerificationEmail(user.email, newCode).catch((err) =>
  log.error("Failed to send verification email", err)
);
```

---

## Email service

The `email.ts` module configures a nodemailer transporter from environment variables:

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- Defaults to localhost:1025 (Mailhog/MailCatcher for development)
- Sends from `noreply@ztris.com` by default

Two email functions:

- `sendPasswordResetEmail(to, code)` -- 6-digit code in a styled HTML template
- `sendVerificationEmail(to, verificationCode)` -- clickable verify link pointing to `/api/auth/verify-email?code=...`
