# @ztris/worker

BullMQ-based background worker for Monte Carlo simulations. Connects to
Redis/Dragonfly, pulls jobs from the `simulation` queue, runs the shared
simulation engine against project data in Postgres, and writes results back.

## Architecture overview

```
 Next.js app (web)             Worker process (@ztris/worker)
 ----------------------        --------------------------------
 use-simulation hook           src/index.ts
   |                             |
   | (currently runs inline      | new Worker("simulation", ...)
   |  via @ztris/shared          |       |
   |  runSimulation())           |       v
   |                             | simulation.processor.ts
   v                             |   - loads project + nodes from Prisma
 tRPC simulation.create         |   - calls runSimulation() from @ztris/shared
   |                             |   - writes results to Prisma
   v                             |   - reports progress via job.updateProgress()
 Prisma (Postgres)  <-----------+
   |
   v
 SSE endpoint (/api/sse/simulation/[jobId])
   polls Prisma for status/progress
   streams updates to browser via text/event-stream
```

**Note:** The current frontend (`use-simulation.ts`) runs `runSimulation()`
inline on the client side rather than enqueuing a BullMQ job. The worker
infrastructure exists as an alternative execution path for server-side
processing. The SSE progress endpoint polls the `simulation` table in Postgres,
so it works with both execution modes.

## Job lifecycle

### 1. Enqueue

A job is added to the `simulation` BullMQ queue with the following payload:

```typescript
interface SimulationJobData {
  simulationId: number;  // Pre-created simulation row ID
  projectId: number;
  steps: number;         // Number of Monte Carlo iterations
  nodeIds: number[];     // Active constant node IDs to sample
  sceneryName: string;   // Which scenery (scenario) to use
  year: string;          // Target year for value resolution
}
```

The caller must first create a `Simulation` row in Postgres (via
`tRPC simulation.create`) with `status: "idle"`, then enqueue the job with
the returned `simulationId`.

### 2. Process

The worker picks up the job and calls `processSimulation()`:

1. Sets `simulation.status = "running"` in Postgres.
2. Loads the project and all active nodes (`status: 1`) with their sceneries
   from Prisma.
3. Converts raw Prisma objects to typed structures via `toProjectData()` and
   `typedNodes()`.
4. Calls `runSimulation()` from `@ztris/shared`, passing a progress callback.
5. The progress callback:
   - Calls `job.updateProgress(pct)` on every invocation (BullMQ native
     progress, available to queue listeners).
   - Every 10% increment, fire-and-forget updates `simulation.progress` in
     Postgres so the SSE endpoint can read it.
6. On success, writes final results to Postgres:
   - `samples` -- raw array of Monte Carlo output values
   - `csvData` -- per-iteration breakdown with node-level sampled values
   - `operationData` -- percentile table (0th through 100th, step 10)
   - `executionTime` -- wall-clock seconds
   - `progress: 100`, `status: "completed"`

### 3. Complete / Fail

- **Completed:** The worker emits a `completed` event. The processor returns
  `result.percentiles` as the job's return value. The simulation row in Postgres
  already has `status: "completed"` at this point.
- **Failed:** The catch block sets `simulation.status = "failed"` and
  `progress: 0` in Postgres, then re-throws the error so BullMQ marks the job
  as failed. The worker emits a `failed` event with the error.

## Worker configuration

Defined in `src/index.ts`:

| Setting | Value | Notes |
|---------|-------|-------|
| Queue name | `"simulation"` | Shared between producer and consumer |
| Concurrency | `2` | Two jobs processed in parallel per worker instance |
| Redis option | `maxRetriesPerRequest: null` | Required by BullMQ for blocking commands |
| Connection | `process.env.REDIS_URL` or `redis://localhost:6379` | ioredis instance |

### Logging

Uses `createLogger("worker")` from `@ztris/shared`. Output format depends on
environment:

- Development: colored pretty-print to stdout/stderr with timestamps
- Production (`NODE_ENV=production`): JSON lines, minimum level `warn`
- Configurable via `LOG_LEVEL` and `LOG_FORMAT` env vars

### Graceful shutdown

The worker listens for `SIGTERM` and `SIGINT`. On either signal it:

1. Calls `worker.close()` -- waits for in-progress jobs to finish, stops
   accepting new ones.
2. Calls `connection.quit()` -- cleanly disconnects from Redis.
3. Exits with code 0.

This makes it safe for container orchestrators (Docker, Kubernetes) to stop the
process without losing in-flight work.

## Simulation processor detail

`src/processors/simulation.processor.ts` -- the core processing function.

### Step-by-step execution

```
processSimulation(job)
  |
  +-- UPDATE simulation SET status='running'
  |
  +-- SELECT project WITH nodes (status=1) WITH sceneries (status=1)
  |
  +-- toProjectData(project)     -- extract yearFrom, yearTo, sceneryNames, etc.
  +-- typedNodes(project.nodes)  -- cast JSON fields to typed interfaces
  |
  +-- runSimulation(config, nodes, projectData, onProgress)
  |     |
  |     +-- buildNodeMap(nodes)        -- Map<nodeId, NodeWithSceneries>
  |     +-- find tier-0 node           -- the root/output node
  |     +-- for j = 0 to steps:
  |     |     +-- evaluateFormulaWithSamples(tier0.formula, ...)
  |     |     |     +-- for each token in formula:
  |     |     |     |     CONSTANT + not active --> use node.unite value
  |     |     |     |     CONSTANT + active     --> sampleFromDistribution()
  |     |     |     |     VARIABLE              --> recurse into sub-formula
  |     |     |     +-- join parts into expression string
  |     |     |     +-- evaluateExpression() via mathjs
  |     |     +-- collect sample + csvRow
  |     |     +-- every 100 iterations: call onProgress(j+1, steps)
  |     |
  |     +-- computePercentiles(samples) -- [0,10,20,...,100]
  |     +-- return { samples, csvData, percentiles, executionTime }
  |
  +-- UPDATE simulation SET samples, csvData, operationData, executionTime,
  |                         progress=100, status='completed'
  |
  +-- return result.percentiles
```

### Distribution sampling

Active constant nodes are sampled from their configured distribution shape.
The `@ztris/shared` package supports 11 distribution types: Normal, Uniform,
Triangular, PERT, Lognormal, Exponential, Poisson, Binomial, Geometric, Beta,
and Custom.

### Formula evaluation

Formulas are token arrays where integers represent node ID references and
strings represent operators (`+`, `-`, `*`, `/`). VARIABLE nodes are resolved
recursively. Circular references are detected via a `visited` set and resolve
to `0`. The final expression string is evaluated using mathjs.

## Error handling

### Within the processor

- If the project is not found, throws `Error("Project {id} not found")`.
- Any exception in `runSimulation()` or Prisma writes is caught by the
  try/catch in `processSimulation()`.
- On failure, the simulation row is updated to `status: "failed"`, `progress: 0`
  before re-throwing.
- The re-throw allows BullMQ to record the failure reason on the job object.

### BullMQ-level

- The worker emits `"failed"` events with the job and error, logged via the
  shared logger.
- The worker emits `"error"` events for connection-level or unexpected errors.
- **No explicit retry configuration is set.** BullMQ defaults apply: jobs that
  fail are not automatically retried unless the queue or job specifies
  `attempts > 1`. To add retries, configure `attempts` and `backoff` either on
  the `Worker` options or per-job when adding to the queue.

### SSE timeout

The SSE endpoint at `/api/sse/simulation/[jobId]` has a 5-minute timeout. If
the simulation has not reached `"completed"` or `"failed"` status within that
window, the stream sends `status: "timeout"` and closes.

## Progress reporting

Progress flows through two channels:

1. **BullMQ job progress:** `job.updateProgress(pct)` is called every time the
   `onProgress` callback fires (every 100 iterations). This is available to
   any BullMQ queue event listener.

2. **Postgres polling:** Every 10% progress increment, the processor writes
   `simulation.progress = pct` to the database (fire-and-forget, errors
   swallowed). The SSE endpoint polls this value every 1 second and streams it
   to the browser as `text/event-stream` events.

The progress callback fires every 100 iterations. For a 1000-step simulation,
that means 10 progress updates. For 10,000 steps, 100 updates. The Postgres
write only happens at 10% boundaries to avoid excessive DB traffic.

## Scaling considerations

### Horizontal scaling

- Multiple worker instances can run simultaneously. BullMQ uses Redis atomic
  operations for job distribution, so no two workers will process the same job.
- Each instance handles up to `concurrency: 2` jobs in parallel. For N
  instances, the system can process 2N jobs concurrently.

### Vertical scaling

- `runSimulation()` is CPU-bound (pure computation loop with mathjs
  evaluation). It runs synchronously on the main thread.
- For very large step counts (>100k), consider increasing the Node.js heap
  size (`--max-old-space-size`) since all samples and csvData are held in
  memory before writing to Postgres.
- The `concurrency: 2` setting means two simulations share the event loop. If
  simulations are long-running, this may cause one to starve the other of CPU
  time since the computation is synchronous. Reducing concurrency to 1 or
  offloading to worker threads would mitigate this.

### Memory

- Each simulation stores `steps` samples (numbers) plus `steps` csvData rows
  (objects with one key per node). For 10,000 steps and 20 nodes, expect
  roughly 10-20 MB of heap per running simulation.
- Results are written to Postgres as JSON columns. Large simulations
  (>100k steps) will produce multi-MB JSON payloads in the `samples` and
  `csvData` columns.

### Redis/Dragonfly

- BullMQ stores job metadata, progress, and return values in Redis. Job data
  is serialized as JSON. For this workload the Redis memory footprint is small
  (kilobytes per job) since the heavy results go to Postgres.
- The fire-and-forget Postgres writes in the progress callback mean that if
  Postgres is slow, progress updates are silently dropped without blocking the
  simulation.

## Environment requirements

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `REDIS_URL` | Yes | `redis://localhost:6379` | Redis or Dragonfly connection URI. Must support BullMQ blocking commands. |
| `DATABASE_URL` | Yes | (none) | Postgres connection string, used by Prisma. |
| `LOG_LEVEL` | No | `debug` (dev) / `warn` (prod) | Minimum log level: `debug`, `info`, `warn`, `error` |
| `LOG_FORMAT` | No | `pretty` (dev) / `json` (prod) | Log output format |
| `NODE_ENV` | No | (none) | Affects log defaults |

The `.env` file at the monorepo root (`v2/.env`) is loaded via `dotenv-cli` in
both the `dev` and `start` scripts.

## Scripts

```bash
# Development (tsx watch, auto-reload on changes)
pnpm dev

# Production (requires prior build)
pnpm build   # tsc -> dist/
pnpm start   # node dist/index.js
```

## Dependencies

| Package | Purpose |
|---------|---------|
| `bullmq` | Job queue framework (Redis-backed) |
| `ioredis` | Redis client (required by BullMQ) |
| `@ztris/db` | Prisma client for Postgres access |
| `@ztris/shared` | Simulation engine, formula evaluator, typed wrappers, logger |
