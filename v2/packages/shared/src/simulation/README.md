# Simulation Engine

Monte Carlo simulation engine for the Ztris financial modeling platform. Executes iterative stochastic sampling over a tree of financial nodes, producing distributional output for risk analysis.

## Source Files

- `engine.ts` -- Core simulation loop, formula evaluation with sampling, percentile computation.
- `types.ts` -- TypeScript interfaces for configuration, results, CSV data rows, and progress reporting.

## Engine Architecture

The simulation is a pure function: `runSimulation(config, nodes, project, onProgress?) => SimulationResult`. It takes a set of financial nodes (a tree), project metadata, and a configuration object, then runs a Monte Carlo loop to produce a distribution of outcomes for the tier-0 (root) node.

### High-Level Flow

```
runSimulation
  |
  +-- buildNodeMap(nodes)            -- O(1) lookup map: nodeId -> NodeWithSceneries
  +-- find tier-0 node               -- the root of the financial tree
  +-- for j = 0..steps-1:
  |     +-- evaluateFormulaWithSamples(tier0.formula, ...)
  |     |     +-- for each token in formula:
  |     |           - integer token (node ID):
  |     |               CONSTANT + inactive  -> use node.unit value directly
  |     |               CONSTANT + active    -> sample from distributionShape[0]
  |     |               VARIABLE             -> recurse into sub-formula
  |     |           - string token (operator) -> push as-is
  |     |     +-- join parts, evaluate via mathjs
  |     +-- collect result into samples[]
  |     +-- collect per-node values into csvData[]
  |     +-- report progress every 100 iterations
  |
  +-- computePercentiles(samples)
  +-- return { samples, csvData, percentiles, executionTime }
```

### Node Resolution Rules

The engine walks the tier-0 node's formula, which is a token array of `(number | string)[]`. Each token is either:

1. **A number** -- interpreted as a node ID. The engine looks up the referenced node and resolves its value:
   - **CONSTANT node, not in `activeNodeIds`**: Uses the node's `unit` field as a fixed scalar. If `unit` is null or empty, substitutes `0`.
   - **CONSTANT node, in `activeNodeIds`**: Samples a random value from `distributionShape[0]` using `sampleFromDistribution()`. If no distribution is configured, falls back to the `unit` value.
   - **VARIABLE node**: Recursively calls `evaluateFormulaWithSamples` on that node's own formula. The result is wrapped in parentheses to preserve operator precedence.

2. **A string** -- interpreted as an arithmetic operator (`+`, `-`, `*`, `/`, `^`, etc.) and pushed directly into the expression.

### Circular Reference Protection

A `visited` set tracks which node IDs are currently being recursively evaluated. If a node ID appears again while already in the call stack, the engine substitutes `0` instead of recursing, preventing infinite loops. The visited set is cleaned up (via `delete`) after each recursive call returns, so the same node can appear in separate branches of the formula tree without being blocked.

## Iteration Loop

Each iteration (from `0` to `config.steps - 1`) performs the following:

1. **Initialize a CSV row** -- an empty `Record<string, number>` to track per-node values for this iteration.
2. **Evaluate the tier-0 formula** -- `evaluateFormulaWithSamples()` walks the formula tokens, resolving each node. Active CONSTANT nodes are sampled stochastically; inactive ones use deterministic values; VARIABLE nodes recurse. Each resolved value is recorded in the CSV row keyed by node name.
3. **Build expression string** -- all resolved parts are concatenated into a single mathematical expression string (e.g., `"(1234.56)*(789.01)+(42)"`).
4. **Evaluate expression** -- the expression is passed to `evaluateExpression()`, which uses mathjs. The evaluator handles implicit multiplication (`5(3)` becomes `5*(3)`), adjacent parentheses (`)(` becomes `)*(`), and null tokens (`*null` becomes `*1`, standalone `null` becomes `0`).
5. **Collect result** -- if the expression evaluates to a valid finite number, it is pushed to the `samples[]` array and added to `csvData[]` along with per-node values and metadata (`_iteration`, `_result`).
6. **Null results are dropped** -- if expression evaluation returns `null` (due to malformed expressions or non-finite results), the iteration produces no output. This means `samples.length` may be less than `config.steps`.

## Percentile Calculation

`computePercentiles(samples)` computes 11 percentile values at `[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]`:

```
sorted = samples.sort(ascending)
for p in [0, 10, 20, ..., 100]:
    index = floor((p / 100) * (sorted.length - 1))
    percentiles[p] = sorted[index]
```

This is a nearest-rank method. The 0th percentile equals the minimum value, the 100th equals the maximum. For the 50th percentile (median), the index lands at `floor(0.5 * (n-1))`, which for even-length arrays selects the lower-middle element rather than interpolating.

Returns an empty object `{}` if the samples array is empty.

The percentiles are keyed as strings (`"0"`, `"10"`, ..., `"100"`) in the returned `Record<string, number>`.

## CSV Data Generation

Each successful iteration produces one `CsvDataRow` entry in the `csvData` array. A `CsvDataRow` is a flat `Record<string, number>` with the following structure:

| Key | Description |
|-----|-------------|
| `_iteration` | 1-indexed iteration number |
| `_result` | Final computed value for the tier-0 node |
| `<node name>` | The value used for that node in this iteration (sampled or deterministic) |

Node names are used as keys (not node IDs), so the CSV output is human-readable. Every node that participates in the formula tree for a given iteration gets an entry. The tier-0 node's own name is also included with its computed result.

## Progress Reporting

The optional `onProgress` callback is invoked every 100 iterations:

```typescript
if (onProgress && (j + 1) % 100 === 0) {
    onProgress(j + 1, config.steps);
}
```

This is used by the BullMQ worker to emit SSE events at `/api/sse/simulation/[jobId]`. The `SimulationProgress` type defines the shape:

```typescript
interface SimulationProgress {
    progress: number;    // current iteration count
    total: number;       // total steps
    status: "running" | "completed" | "failed";
    error?: string;
}
```

Note: progress is not reported on the final iteration unless `config.steps` is a multiple of 100. The worker layer handles emitting a final "completed" event separately.

## Input Configuration

```typescript
interface SimulationConfig {
    projectId: number;        // ID of the project being simulated
    steps: number;            // Number of Monte Carlo iterations
    activeNodeIds: number[];  // Node IDs whose distributions should be sampled
    sceneryName: string;      // Which scenario to use (not used in engine directly)
    year: string;             // Which year to simulate (not used in engine directly)
}
```

**`activeNodeIds`** is the critical parameter controlling stochasticity. Only CONSTANT nodes whose IDs appear in this set will have their distribution shapes sampled. All other CONSTANT nodes use their fixed `unit` value. This allows users to selectively enable randomness on specific inputs.

**`sceneryName` and `year`** are present in the config for metadata/storage purposes but are not directly consumed by `runSimulation`. The node data passed as the `nodes` parameter is expected to already reflect the correct scenery/year context (the `unit` field on each node carries the relevant value). The worker preprocesses nodes to set `unit` from the appropriate scenery and year before calling the engine.

## Output Format

```typescript
interface SimulationResult {
    samples: number[];                   // Raw array of tier-0 outcomes, one per successful iteration
    csvData: CsvDataRow[];               // Per-iteration breakdown with node-level values
    percentiles: Record<string, number>; // Percentile map: "0".."100" in steps of 10
    executionTime: number;               // Wall-clock time in seconds
}
```

## Error Handling and Edge Cases

### Missing Tier-0 Node
If no node with `tier === 0` exists, or the tier-0 node has no formula, the engine returns immediately with empty results: `{ samples: [], csvData: [], percentiles: {}, executionTime: 0 }`.

### Missing Node References
If a formula token references a node ID that does not exist in the node map, the engine substitutes `"0"` and continues. No error is thrown.

### Missing Distribution Shape
If an active CONSTANT node has no `distributionShape` (null or empty array), the engine falls back to using the node's `unit` value deterministically. This is a silent fallback.

### Expression Evaluation Failures
The `evaluateExpression` function catches all exceptions from mathjs and returns `null`. Results that are `NaN` or `Infinity` are also converted to `null`. Iterations that produce `null` are silently dropped from both `samples` and `csvData`.

### Null Handling in Expressions
Before mathjs evaluation, the expression string undergoes null token cleanup:
- `*null` and `/null` are replaced with `*1` (multiplicative identity, avoids division-by-zero).
- Standalone `null` is replaced with `0` (additive identity).

### Circular References
Handled by the `visited` set as described above. Circular paths resolve to `0`.

### Unknown Distribution Names
The `sampleFromDistribution` function has a default case: if the distribution name is not recognized, it falls back to `config.mean` or `config.min` or `0`. No error is thrown.

## Performance Considerations

### Time Complexity
Each iteration walks the entire formula tree from the tier-0 node down through all VARIABLE nodes recursively. For a tree of depth `d` with `n` total formula tokens across all levels, a single iteration is `O(n)`. The full simulation is `O(steps * n)`.

### Memory
- `samples[]` holds one `number` per successful iteration: `O(steps)`.
- `csvData[]` holds one flat record per iteration, with one key per participating node: `O(steps * nodeCount)`. For large simulations (e.g., 100,000 steps with 50 nodes), this can reach hundreds of megabytes.
- The `sorted` array in `computePercentiles` creates a copy of `samples`: `O(steps)` additional memory.

### Node Map
`buildNodeMap` converts the node array into a `Map<number, NodeWithSceneries>` for O(1) lookups during formula traversal. This is built once before the loop starts.

### Progress Callback Frequency
Progress is reported every 100 iterations. This is a fixed interval, not configurable. For very large step counts, this results in frequent callbacks. For step counts below 100, no progress is reported during the loop.

### Distribution Sampling
Each active node is sampled independently per iteration using its configured distribution. The sampling functions are stateless and use `Math.random()` as the underlying PRNG. There is no seed support, so results are not reproducible across runs.

### Expression Evaluation
The engine builds a new expression string per iteration and evaluates it through mathjs. This involves string concatenation, regex processing, and parsing on every iteration. The mathjs `evaluate` call is the primary computational cost per iteration, as it parses the expression from scratch each time (no AST caching).
