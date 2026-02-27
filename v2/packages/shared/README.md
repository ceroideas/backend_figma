# @ztris/shared

Core computation library for the Ztris financial modeling platform. This package contains the formula engine, probability distribution samplers, Monte Carlo simulation engine, Zod validation schemas, and shared TypeScript types. It has no framework dependencies and runs in both Node.js and browser environments.

**Dependencies**: `mathjs` (expression evaluation), `zod` (schema validation).

**Build**: `tsc` to `dist/`. Entry point: `src/index.ts`.

---

## Table of Contents

- [Package Exports (Public API)](#package-exports-public-api)
- [Type System](#type-system)
- [Formula System](#formula-system)
  - [Token Format](#token-format)
  - [Expression Evaluator](#expression-evaluator)
  - [Formula Resolution Algorithm](#formula-resolution-algorithm)
  - [Dynamic Year Resolution](#dynamic-year-resolution)
  - [Computed Values for VARIABLE Nodes](#computed-values-for-variable-nodes)
  - [Constants and Operators](#constants-and-operators)
- [Impact Analysis](#impact-analysis)
  - [Formula Classification](#formula-classification)
  - [Additive Formulas (sum-only / subtract-only)](#additive-formulas)
  - [Multiplicative Formulas](#multiplicative-formulas)
  - [Division Formulas](#division-formulas)
  - [Helper: calculateTier0WithOverride](#helper-calculatetier0withoverride)
- [Distribution Catalog](#distribution-catalog)
  - [Dispatcher: sampleFromDistribution](#dispatcher-samplefromdistribution)
  - [All 11 Distributions](#all-11-distributions)
- [Simulation Engine](#simulation-engine)
  - [Configuration](#simulation-configuration)
  - [Iteration Loop](#iteration-loop)
  - [Percentile Calculation](#percentile-calculation)
  - [Result Shape](#result-shape)
- [Validation Schemas](#validation-schemas)
- [Typed Prisma Wrappers](#typed-prisma-wrappers)
- [Logger](#logger)
- [Usage Examples](#usage-examples)

---

## Package Exports (Public API)

File: `src/index.ts`

```ts
// Constants
export { OPERATOR_LABELS, OPERATORS } from "./constants";

// Validation (Zod schemas + inferred types)
export * from "./validation/schemas";

// Formula engine
export * from "./formula/evaluator";   // evaluateExpression, evaluateBatch
export * from "./formula/parser";      // buildNodeMap, resolveFormulaValue, computeCalculatedValues, resolveDynamicYears, resolveFormulaDisplay
export * from "./formula/types";       // NodeWithSceneries, ProjectData, Formula, etc.
export type { CalcItem } from "./formula/types";

// Impact analysis
export {
  type NodeImpact,
  getNodeValue,
  calculateTier0WithOverride,
  classifyFormulaOperators,
  calculateMultiplyImpacts,
  calculateDivideImpacts,
  getCombinations,
} from "./formula/impact";

// Simulation engine
export * from "./simulation/engine";   // runSimulation, computePercentiles
export * from "./simulation/types";    // SimulationConfig, SimulationResult, CsvDataRow, SimulationProgress

// Logger
export { createLogger, type Logger } from "./logger";

// Typed Prisma wrappers
export {
  type TypedProject,
  typedProject,
  typedNodes,
  toProjectData,
} from "./typed-prisma";
```

---

## Type System

File: `src/formula/types.ts`

### Core Types

```ts
type FormulaToken = number | string;
type Formula = FormulaToken[];
```

A `Formula` is an array where:
- **number** tokens are node IDs (references to other nodes in the tree)
- **string** tokens are operators (`+`, `-`, `*`, `/`, `(`, `)`, etc.) or literal numeric strings

### CalcItem (UI-level formula representation)

```ts
interface CalcItem {
  name: string;       // Display name (node name or operator symbol)
  operator: boolean;  // true if this is an operator, false if node reference
  id?: number | string;
  img?: string;       // Optional icon path
}
```

### NodeWithSceneries

The primary data structure for a node with all its scenario data loaded:

```ts
interface NodeWithSceneries {
  id: number;
  projectId: number;
  parentNodeId: number | null;
  tier: number;                          // 0 = root, 1+ = children
  name: string;
  description: string | null;
  type: "CONSTANT" | "VARIABLE";         // CONSTANT = leaf value, VARIABLE = computed from formula
  distributionShape: DistributionShape[] | null;  // Probability distribution config for simulation
  unit: string | null;                   // "unite" value used in simulation when node is inactive
  formula: Formula | null;               // Token array for VARIABLE nodes
  newFormula: unknown | null;            // CalcItem[] for UI display
  hiddenTable: boolean;
  hiddenNode: boolean;
  status: number;
  defaultYear: number | null;
  lineColor: string | null;
  defaultGrowth: number | null;
  defaultGrowthPercentage: number | null;
  sceneries: SceneryData[];
}
```

### SceneryData

```ts
interface SceneryData {
  id: number;
  nodeId: number;
  name: string;                          // Scenery name (e.g., "Optimistic", "Base", "Pessimistic")
  years: Record<string, number>;         // { "2024": 100, "2025": 120 }
  dynamicYears: DynamicYear[] | null;    // Formula-based year calculations
  status: number;
}
```

### DynamicYear

Allows a year's value to be computed from a formula instead of stored statically:

```ts
interface DynamicYear {
  year: number;
  formula: DynamicYearFormulaPart[];
}

interface DynamicYearFormulaPart {
  formula: (number | string)[];   // Tokens: numbers 1-4 are special placeholders, strings are literal operators/values
}
```

### DistributionShape

Configuration for a probability distribution, used by the simulation engine:

```ts
interface DistributionShape {
  name: string;                   // Distribution name (e.g., "Normal", "Uniforme", "Triangular")
  mean?: number | string;
  stDev?: number | string;
  min?: number | string;
  max?: number | string;
  mode?: number | string;
  rate?: number | string;
  lambda?: number | string;
  lamda?: number | string;        // Legacy typo alias for lambda
  trials?: number | string;
  probability?: number | string;
  alpha?: number | string;
  beta?: number | string;
  form?: number | string;         // Weibull shape parameter (k)
  scale?: number | string;        // Weibull scale parameter (lambda)
  population?: number | string;
  success?: number | string;
  type?: string;
  [key: string]: unknown;
}
```

### ProjectData

Subset of project fields needed by formula and simulation engines:

```ts
interface ProjectData {
  id: number;
  yearFrom: number;
  yearTo: number;
  sceneryNames: string[];
  defaultYear: number | null;
  defaultGrowthPercentage: number | null;
}
```

### CalculatedScenery

Output of `computeCalculatedValues` for a VARIABLE node:

```ts
interface CalculatedScenery {
  name: string;
  years: Record<string, number | null>;
}
```

---

## Formula System

### Token Format

Formulas are stored as JSON arrays of mixed types:

```
[42, "+", 17, "*", 23]
```

This means: `Node#42 + Node#17 * Node#23`

- Integer tokens are **node IDs** that get resolved to numeric values at evaluation time
- String tokens are **operators** or **literal values** passed through to the expression evaluator

### Expression Evaluator

File: `src/formula/evaluator.ts`

Uses `mathjs` for safe expression evaluation. Before calling mathjs, the evaluator applies these transformations:

1. **Implicit multiplication**: `5(3+2)` becomes `5*(3+2)` (runs up to 10 passes)
2. **Adjacent parentheses**: `)(` becomes `)*(`
3. **Null handling**: `*null` and `/null` become `*1`; remaining `null` becomes `0`
4. mathjs natively handles `^` as the power operator

Returns `number | null`. Returns `null` for empty input, NaN, Infinity, or evaluation errors.

```ts
evaluateExpression("5 * (3 + 2)")  // => 25
evaluateExpression("10 / null")     // => 10 (null replaced with 1)
evaluateExpression("null + 5")      // => 5 (null replaced with 0)
evaluateExpression("")              // => null
```

`evaluateBatch(expressions: string[])` maps `evaluateExpression` over an array.

### Formula Resolution Algorithm

File: `src/formula/parser.ts`

**`resolveFormulaValue(formula, sceneryName, year, nodeMap, project, visited?)`** recursively resolves a formula to a number:

1. Iterate over each token in the formula array
2. If the token is a **string** (operator): push it directly to the parts array
3. If the token is a **number** (node ID):
   - Look up the referenced node in `nodeMap` (a `Map<number, NodeWithSceneries>`)
   - If the node is missing or creates a circular reference (tracked via `visited` Set): push `"0"`
   - If the node is **CONSTANT**: find the matching scenery by name, resolve dynamic years, get the value for the requested year
   - If the node is **VARIABLE**: recursively call `resolveFormulaValue` on that node's formula (with circular reference protection)
4. Join all parts with spaces into an expression string
5. Pass the expression to `evaluateExpression` and return the result

**Circular reference protection**: The `visited` Set tracks which node IDs are currently being resolved. Before recursing into a VARIABLE node, its ID is added to `visited`. After recursion completes, the ID is removed. If a node ID is already in `visited`, resolution short-circuits to `"0"`.

**`buildNodeMap(nodes)`** creates a `Map<number, NodeWithSceneries>` for O(1) lookups during formula resolution.

### Dynamic Year Resolution

**`resolveDynamicYears(baseYears, dynamicYears, node, project)`** computes year values that are defined by formulas rather than static values.

Dynamic year formula tokens use numeric placeholders:
- `1` = the node's `defaultGrowthPercentage`
- `2` = the project's `defaultGrowthPercentage`
- `3` = the scenery value at the project's `defaultYear`
- `4` = the scenery value at the previous year (`year - 1`)

String tokens in dynamic year formulas are passed through as literal expression parts.

The function processes dynamic years in order, so later years can reference earlier computed years (e.g., token `4` references the prior year which may itself have been dynamically computed).

After building the expression string from tokens, the same regex transformations are applied (implicit multiplication, null handling) before evaluation.

### Computed Values for VARIABLE Nodes

**`computeCalculatedValues(node, project, nodeMap)`** computes a VARIABLE node's values across all sceneries and years:

- Returns `CalculatedScenery[]` (empty array if node is CONSTANT or has no formula)
- Iterates over `project.sceneryNames` x `[yearFrom..yearTo]`
- Calls `resolveFormulaValue` for each (scenery, year) pair

**`resolveFormulaDisplay(formula, nodeMap)`** converts a formula to a human-readable string by replacing node IDs with node names (e.g., `[42, "+", 17]` becomes `"Revenue + Cost"`).

### Constants and Operators

File: `src/formula/constants.ts`

```ts
const OPERATORS = ["+", "-", "*", "/", "=", "(", ")", "?", ":", "==", "!=", ">", ">=", "<", "<=", "&", "|"] as const;
const OPERATOR_LABELS: Record<string, string>  // Maps each operator to its display label
```

Includes arithmetic, comparison, logical, and ternary operators.

---

## Impact Analysis

File: `src/formula/impact.ts`

The impact analysis system decomposes changes in the tier-0 (root) node's value into contributions from each child node. This is used by the "Inspect" page to show waterfall charts of how each variable drives changes year-over-year.

### NodeImpact Type

```ts
interface NodeImpact {
  nodeId: number;
  name: string;
  letter: string;        // Display letter (e.g., "A", "B", "C")
  oldValue: number;      // Value at year1
  newValue: number;      // Value at year2
  impact: number;        // Absolute contribution to tier-0 change
  tier: number;
  percentage: number;    // Percentage of total tier-0 change
}
```

### Formula Classification

**`classifyFormulaOperators(formula)`** analyzes a tier-0 formula and returns one of:
- `"sum-only"` -- all operators are `+` (or no operators at all)
- `"subtract-only"` -- all operators are `-`
- `"multiply"` -- all operators are `*`
- `"divide"` -- all operators are `/`
- `"mixed"` -- combination of different operator types

This classification determines which impact calculation method to use.

### Additive Formulas

For `sum-only` and `subtract-only` formulas, impact decomposition is straightforward: each node's impact is simply `newValue - oldValue` (or the negation for subtraction). No interaction effects exist because `(A+dA) + (B+dB) = A + B + dA + dB`.

### Multiplicative Formulas

**`calculateMultiplyImpacts(variableData, tier0OldVal)`**

For formulas like `A * B * C`, changing multiple variables simultaneously produces **interaction effects**. The algorithm:

1. **Direct impacts**: For each variable `i`, compute `(newValue_i - oldValue_i) * product(oldValue_j for j != i)`. This is the first-order effect of changing only variable `i`.

2. **Interaction effects**: For every subset of 2 or more variables, compute the cross-term: `product(newValue_i - oldValue_i for i in subset) * product(oldValue_j for j not in subset)`. Uses `getCombinations(n, k)` to enumerate all subsets of size 2..n.

3. **Distribution of interactions**: The total interaction effect is distributed back to individual variables proportionally to the absolute value of their direct impacts. If variable `i` has direct impact `d_i`, it receives `(|d_i| / sum(|d_j|)) * totalInteraction` as its share.

4. **Final impact**: `directImpact_i + interactionShare_i`. Percentages are computed as `(finalImpact_i / totalDifference) * 100`.

### Division Formulas

**`calculateDivideImpacts(variableData, formula, tier0OldVal, tier0NewVal, nodeMap, sceneryName, year1, year2, project)`**

For division formulas, interaction decomposition is not cleanly separable. Instead, the algorithm uses a **marginal contribution** approach:

For each variable, compute `calculateTier0WithOverride(tier0, nodeId, newValue, ...)` which evaluates the tier-0 formula with only that one variable changed to its new value while all others remain at old values. The impact is `tier0WithOneChanged - tier0OldVal`.

### Helper: calculateTier0WithOverride

**`calculateTier0WithOverride(tier0, overrideNodeId, overrideValue, sceneryName, year, nodeMap, project)`**

Evaluates the tier-0 formula but replaces one specific node's value with a provided override. All other nodes resolve normally via `getNodeValue`. This enables counterfactual analysis: "what would tier-0 be if only this one node changed?"

### Helper: getNodeValue

**`getNodeValue(node, sceneryName, year, nodeMap, project)`** returns the resolved value for any node:
- CONSTANT nodes: looks up the scenery value (with dynamic year resolution)
- VARIABLE nodes: calls `resolveFormulaValue` on the node's formula

---

## Distribution Catalog

File: `src/distributions/index.ts` (dispatcher) and individual files per distribution.

Each distribution module exports:
- `*Sample(...)` -- returns a single random sample
- `*Histogram(...)` -- returns `{ x: number[], y: number[] }` for PDF/PMF visualization

### Dispatcher: sampleFromDistribution

```ts
function sampleFromDistribution(config: DistributionShape): number
```

Accepts a `DistributionShape` object and dispatches to the appropriate sampler based on `config.name` (case-insensitive). Supports both English and Spanish names, plus legacy typos:

| config.name matches | Aliases |
|---|---|
| `"uniform"` | `"uniforme"` |
| `"normal"` | `"gaussian"` |
| `"exponential"` | `"exponencial"` |
| `"triangular"` | -- |
| `"poisson"` | -- (also reads `lamda` field as fallback for `lambda`) |
| `"binomial"` | `"binominal"` (legacy typo) |
| `"lognormal"` | `"log-normal"` |
| `"geometric"` | `"geometrical"` |
| `"weibull"` | -- |
| `"beta"` | -- |
| `"hypergeometric"` | -- |

**Default fallback**: returns `config.mean` or `config.min` or `0`.

### All 11 Distributions

| Distribution | File | Sample Function Signature | Algorithm | DistributionShape Fields Used |
|---|---|---|---|---|
| **Uniform** | `uniform.ts` | `uniformSample(min, max)` | `min + random() * (max - min)` | `min`, `max` |
| **Normal** | `normal.ts` | `normalSample(mean, stDev)` | Box-Muller transform | `mean`, `stDev` (default 1) |
| **Exponential** | `exponential.ts` | `exponentialSample(rate)` | Inverse transform: `-rate * ln(1-U)` | `rate` (default 1) |
| **Triangular** | `triangular.ts` | `triangularSample(min, mode, max)` | Inverse CDF with mode branching | `min`, `mode`, `max` |
| **Poisson** | `poisson.ts` | `poissonSample(lambda)` | Knuth's algorithm | `lambda` or `lamda` (default 1) |
| **Binomial** | `binomial.ts` | `binomialSample(trials, probability)` | Count successes in n Bernoulli trials | `trials` (default 10), `probability` (default 0.5) |
| **Lognormal** | `lognormal.ts` | `lognormalSample(mean, stDev)` | Box-Muller on log scale: `exp(ln(mean) + (stDev/mean)*Z)` | `mean`, `stDev` (default 1) |
| **Geometric** | `geometric.ts` | `geometricSample(probability)` | Count trials until first success | `probability` (default 0.5) |
| **Weibull** | `weibull.ts` | `weibullSample(k, lambda)` | Inverse transform: `lambda * (-ln(1-U))^(1/k)` | `form` as k (default 1), `scale` as lambda (default 1) |
| **Beta** | `beta.ts` | `betaSample(alpha, beta)` | Johnk's algorithm (recursive rejection sampling) | `alpha` (default 1), `beta` (default 1) |
| **Hypergeometric** | `hypergeometric.ts` | `hypergeometricSample(populationSize, successCount, draws)` | Fisher-Yates shuffle + count successes in first N draws | `population` (default 50), `success` (default 10), `trials` (default 5) |

---

## Simulation Engine

File: `src/simulation/engine.ts`

### Simulation Configuration

```ts
interface SimulationConfig {
  projectId: number;
  steps: number;              // Number of Monte Carlo iterations
  activeNodeIds: number[];    // Which CONSTANT nodes are stochastic (sampled from distributions)
  sceneryName: string;        // Which scenery to use for non-active node values
  year: string;               // Which year to evaluate
}
```

### Iteration Loop

**`runSimulation(config, nodes, project, onProgress?)`**

The Monte Carlo simulation loop:

1. Build `nodeMap` from all project nodes
2. Create `activeNodeIds` Set from config
3. Find the tier-0 (root) node -- the top-level output variable
4. For each iteration `j` from 0 to `config.steps - 1`:
   a. Call `evaluateFormulaWithSamples` on the tier-0 formula
   b. Collect the result in `samples[]`
   c. Build a `CsvDataRow` with each node's sampled/resolved value for this iteration
5. Compute percentiles from sorted samples
6. Return `SimulationResult`

**`evaluateFormulaWithSamples`** (internal) resolves formula tokens differently than the deterministic `resolveFormulaValue`:

For each token in the formula:
- **String token (operator)**: pushed directly
- **Number token (node ID)**: resolved based on node type and activity:
  - **CONSTANT + NOT active**: uses `node.unit` as a fixed value (the "unite" value). Falls back to `"0"` if null/empty. This value is NOT sampled from a distribution.
  - **CONSTANT + active**: samples from `node.distributionShape[0]` using `sampleFromDistribution`. If no distribution is configured, falls back to the unite value.
  - **VARIABLE**: recursively calls `evaluateFormulaWithSamples` on that node's formula (with circular reference protection via `visited` Set). The result is wrapped in parentheses for correct order of operations.

The final expression string is passed to `evaluateExpression`.

Progress callback fires every 100 iterations: `onProgress(current, total)`.

### Percentile Calculation

**`computePercentiles(samples)`**

1. Sort samples ascending
2. For each percentile p in [0, 10, 20, ..., 100]:
   - `index = floor((p / 100) * (length - 1))`
   - `percentiles[p] = sorted[index]`
3. Returns `Record<string, number>` with keys `"0"`, `"10"`, ..., `"100"`

### Result Shape

```ts
interface SimulationResult {
  samples: number[];                     // Raw samples array (length = steps)
  csvData: CsvDataRow[];                 // Per-iteration node values for CSV export
  percentiles: Record<string, number>;   // Decile percentiles (0-100 by 10)
  executionTime: number;                 // Wall-clock seconds
}

type CsvDataRow = Record<string, number>;
// Keys: _iteration, node names, _result
```

```ts
interface SimulationProgress {
  progress: number;
  total: number;
  status: "running" | "completed" | "failed";
  error?: string;
}
```

---

## Validation Schemas

File: `src/validation/schemas.ts`

All schemas are Zod objects. Each schema has a corresponding inferred TypeScript type exported (e.g., `LoginInput`, `CreateProjectInput`).

### Auth Schemas

| Schema | Fields | Purpose |
|---|---|---|
| `loginSchema` | `email` (email), `password` (string) | Login endpoint input |
| `registerSchema` | `name` (1-255), `email` (email, max 255), `password` (min 8), `phone?` | Registration |
| `sendResetCodeSchema` | `email` (email) | Password reset request |
| `checkResetCodeSchema` | `hashed` (string), `code` (min 1) | Verify reset code |
| `resetPasswordSchema` | `email` (email), `emailHashed`, `password` (min 8) | Set new password |

### Project Schemas

| Schema | Key Fields | Purpose |
|---|---|---|
| `createProjectSchema` | `name`, `yearFrom`, `yearTo`, `sceneryNames[]`, `defaultYear?`, `lineColor?`, `defaultGrowth?`, `defaultGrowthPercentage?` | Create project |
| `updateProjectSchema` | `id` + all create fields optional + `thumb?` (data:image/ URI, max ~2.8MB), `status?` | Update project |
| `savePositionSchema` | `id`, `position: Record<string, {x, y}>` | Save React Flow node positions |
| `saveZoomSchema` | `id`, `zoom: number` | Save viewport zoom |
| `updateAllProjectSchema` | `id`, plus year range, sceneries, defaults | Bulk project update (port of V1 updateProject2) |

### Node Schemas

| Schema | Key Fields | Purpose |
|---|---|---|
| `createNodeSchema` | `projectId`, `parentNodeId?`, `tier`, `name`, `type` ("CONSTANT"/"VARIABLE"), `formula?`, `newFormula?`, `distributionShape?`, `unit?`, `hiddenTable`, `hiddenNode`, growth fields | Create node |
| `updateNodeSchema` | `id` + all create fields optional except projectId/parentNodeId/tier | Update node |
| `distributionConfigSchema` | `name` + all distribution parameters (passthrough for extra fields) | Distribution configuration validation |

### Scenery Schemas

| Schema | Key Fields | Purpose |
|---|---|---|
| `createScenerySchema` | `nodeId`, `name`, `years: Record<string, number>`, `dynamicYears?`, `propagate` (default true) | Create scenery |
| `updateScenerySchema` | `id`, `years?`, `dynamicYears?`, `status?` | Update scenery |
| `saveSceneryNoPropagationSchema` | `data: [{nodeId, name, years}]` | Bulk scenery save without propagation |

### Simulation Schemas

| Schema | Key Fields | Purpose |
|---|---|---|
| `runSimulationSchema` | `projectId`, `name?`, `description?`, `steps?`, `color?`, `nodes?` (alias: `nodeIds?`), `samples?`, `csvData?`, `sceneryName?`, `year?`, `modelSnapshot?` | Create/run simulation |
| `updateSimulationSchema` | `id` + all run fields optional + `operationData?`, `chartImage?` | Update simulation record |

### Formula Schemas

| Schema | Fields | Purpose |
|---|---|---|
| `evaluateExpressionSchema` | `expression: string` | Single expression evaluation |
| `evaluateBatchSchema` | `expressions: string[]` | Batch evaluation |

### Admin Schemas

| Schema | Fields | Purpose |
|---|---|---|
| `updateUserSchema` | `id`, `name?`, `email?`, `isAdmin?`, `isEnabled?`, `phone?` | Admin user management |
| `adminListSchema` | `page` (default 1), `perPage` (default 20), `search?` | Paginated user list |
| `adminStatsDateSchema` | `year`, `month` (1-12) | Admin statistics date filter |

### Internal Sub-Schemas (not exported directly)

- `formulaSchema`: `z.array(z.union([z.number(), z.string()])).nullable()`
- `newFormulaSchema`: `z.array(CalcItem shape).nullable()`
- `positionSchema`: `z.record(string, {x: number, y: number}).optional()`
- `distributionShapeSchema`: full DistributionShape with `.passthrough()`
- `dynamicYearsSchema`: `z.array({year, formula}).nullable()`
- `csvDataSchema`: `z.array(z.record(string, string|number)).nullable()`
- `nodeIdsSchema`: `z.array(z.number()).nullable()`

---

## Typed Prisma Wrappers

File: `src/typed-prisma.ts`

Prisma types all JSON columns as `JsonValue` (essentially `unknown`). These helpers cast raw Prisma query results into the domain types defined in `formula/types.ts`:

- **`typedProject(raw)`** -- Casts `sceneryNames` from `unknown` to `string[]` and `position` from `unknown` to `Record<string, {x, y}> | null`.
- **`typedNodes(rawNodes)`** -- Maps an array of raw Prisma nodes to `NodeWithSceneries[]`, casting `type`, `formula`, `distributionShape`, `years`, and `dynamicYears` fields.
- **`toProjectData(raw)`** -- Extracts the `ProjectData` subset from a raw Prisma project (the fields needed by formula and simulation engines).

---

## Logger

File: `src/logger/index.ts`

Lightweight structured logger that works in both Node.js and browser environments.

```ts
const log = createLogger("shared:formula");
log.debug("resolving formula", { nodeId: 42 });
log.child("parser").info("parsed successfully");
```

- **Levels**: `debug`, `info`, `warn`, `error`
- **Formats**: `"pretty"` (terminal with ANSI colors or browser with CSS), `"json"` (structured JSON for production)
- **Level detection**: reads `LOG_LEVEL` (Node) or `NEXT_PUBLIC_LOG_LEVEL` (browser). Defaults to `"debug"` in development, `"warn"` in production.
- **Format detection**: reads `LOG_FORMAT`. Defaults to `"pretty"` in development/browser, `"json"` in production.
- `error`/`warn` go to `console.error` (stderr); `debug`/`info` go to `console.log` (stdout).

---

## Usage Examples

### Resolving a VARIABLE node's value

```ts
import { buildNodeMap, resolveFormulaValue } from "@ztris/shared";
import type { NodeWithSceneries, ProjectData, Formula } from "@ztris/shared";

const nodes: NodeWithSceneries[] = /* loaded from DB */;
const project: ProjectData = { id: 1, yearFrom: 2024, yearTo: 2028, sceneryNames: ["Base"], defaultYear: 2024, defaultGrowthPercentage: null };

const nodeMap = buildNodeMap(nodes);
const variableNode = nodes.find(n => n.type === "VARIABLE")!;

const value = resolveFormulaValue(
  variableNode.formula as Formula,
  "Base",      // scenery name
  "2025",      // year
  nodeMap,
  project
);
// value: number | null
```

### Computing all values for a VARIABLE node

```ts
import { buildNodeMap, computeCalculatedValues } from "@ztris/shared";

const nodeMap = buildNodeMap(nodes);
const results = computeCalculatedValues(variableNode, project, nodeMap);
// results: CalculatedScenery[] = [{ name: "Base", years: { "2024": 100, "2025": 120, ... } }]
```

### Running a simulation

```ts
import { runSimulation } from "@ztris/shared";

const result = runSimulation(
  {
    projectId: 1,
    steps: 10000,
    activeNodeIds: [5, 8, 12],   // These CONSTANT nodes will be sampled from their distributions
    sceneryName: "Base",
    year: "2025",
  },
  nodes,
  project,
  (current, total) => console.log(`${current}/${total}`)
);

// result.samples: number[] (10000 values)
// result.percentiles: { "0": ..., "10": ..., ..., "100": ... }
// result.executionTime: 1.234 (seconds)
// result.csvData: [{ _iteration: 1, "Revenue": 150, "Cost": 80, "Profit": 70, _result: 70 }, ...]
```

### Sampling from a distribution

```ts
import { sampleFromDistribution } from "@ztris/shared";

const value = sampleFromDistribution({
  name: "Normal",
  mean: 100,
  stDev: 15,
});
// value: random sample from N(100, 15)
```

### Impact analysis

```ts
import {
  classifyFormulaOperators,
  calculateMultiplyImpacts,
  calculateDivideImpacts,
  getNodeValue,
  buildNodeMap,
} from "@ztris/shared";

const tier0 = nodes.find(n => n.tier === 0)!;
const classification = classifyFormulaOperators(tier0.formula!);
// "sum-only" | "subtract-only" | "multiply" | "divide" | "mixed"

if (classification === "multiply") {
  const impacts = calculateMultiplyImpacts(variableData, tier0OldVal);
  // impacts: NodeImpact[] with interaction effects distributed
}

if (classification === "divide") {
  const impacts = calculateDivideImpacts(
    variableData, tier0.formula!, tier0OldVal, tier0NewVal,
    nodeMap, "Base", "2024", "2025", project
  );
  // impacts: NodeImpact[] using marginal contribution method
}
```

### Validating input with Zod schemas

```ts
import { createNodeSchema } from "@ztris/shared";

const parsed = createNodeSchema.parse({
  projectId: 1,
  tier: 1,
  name: "Revenue",
  type: "CONSTANT",
  hiddenTable: false,
  hiddenNode: false,
});
// Throws ZodError if invalid

// Type inference:
import type { CreateNodeInput } from "@ztris/shared";
const input: CreateNodeInput = parsed;
```

### Casting Prisma results to typed domain objects

```ts
import { typedProject, typedNodes, toProjectData } from "@ztris/shared";

const rawProject = await prisma.project.findUnique({ where: { id: 1 } });
const project = typedProject(rawProject!);
// project.sceneryNames is now string[] (not unknown)
// project.position is now Record<string, {x, y}> | null

const rawNodes = await prisma.node.findMany({ where: { projectId: 1 }, include: { sceneries: true } });
const nodes = typedNodes(rawNodes);
// nodes[0].formula is now (number | string)[] | null
// nodes[0].sceneries[0].years is now Record<string, number>

const projectData = toProjectData(rawProject!);
// projectData: ProjectData (subset needed by formula/simulation engines)
```
