# Formula Engine

Technical reference for the formula subsystem in `@ztris/shared`. This module handles formula representation, recursive evaluation, mathematical expression parsing, and impact analysis for the Ztris financial modeling engine.

## Table of Contents

- [Token System](#token-system)
- [Types](#types)
- [Parser](#parser)
- [Evaluator](#evaluator)
- [Impact Analysis](#impact-analysis)
- [Constants](#constants)
- [Module Exports](#module-exports)

---

## Token System

Formulas are represented as arrays of tokens, where each token is either a `number` (referencing a node ID) or a `string` (an operator or literal).

```typescript
type FormulaToken = number | string;
type Formula = FormulaToken[];
```

**Example formula**: `[42, "*", 17, "+", 9]`

This reads as: "the value of node 42, multiplied by the value of node 17, plus the value of node 9."

The token system is the serialization format stored in the database (Prisma `Json` field on the `Node` model). At evaluation time, numeric tokens are resolved to their concrete values by looking up the referenced node's scenery data (for CONSTANT nodes) or by recursively evaluating that node's own formula (for VARIABLE nodes).

String tokens pass through to the expression evaluator verbatim. They can be arithmetic operators (`+`, `-`, `*`, `/`, `^`), parentheses, comparison operators (`==`, `!=`, `>`, `>=`, `<`, `<=`), logical operators (`&`, `|`), or ternary syntax (`?`, `:`).

---

## Types

Defined in `types.ts`. These are the core data structures that flow through the formula engine.

### FormulaToken / Formula

The token primitives described above.

### CalcItem

UI-facing representation of a formula element, used by the node form dialog for formula builder display:

```typescript
interface CalcItem {
  name: string;        // Display name (node name or operator symbol)
  operator: boolean;   // true if this item is an operator, false if a node reference
  id?: number | string;
  img?: string;
}
```

### NodeWithSceneries

The complete node payload including all associated scenery data. This is the primary input to the formula engine:

```typescript
interface NodeWithSceneries {
  id: number;
  projectId: number;
  parentNodeId: number | null;
  tier: number;                          // 0 = root, 1+ = children
  name: string;
  type: "CONSTANT" | "VARIABLE";
  formula: Formula | null;               // null for CONSTANT nodes
  distributionShape: DistributionShape[] | null;
  sceneries: SceneryData[];
  defaultYear: number | null;
  defaultGrowth: number | null;
  defaultGrowthPercentage: number | null;
  // ... other display/status fields
}
```

- **CONSTANT** nodes have their values stored directly in `sceneries[].years`.
- **VARIABLE** nodes have a `formula` that references other nodes by ID.

### SceneryData

Per-node scenario values, keyed by year:

```typescript
interface SceneryData {
  id: number;
  nodeId: number;
  name: string;                          // Scenery name (e.g., "Optimistic", "Base")
  years: Record<string, number>;         // { "2024": 100, "2025": 110 }
  dynamicYears: DynamicYear[] | null;
}
```

### DynamicYear / DynamicYearFormulaPart

Override formulas for specific years within a scenery. A dynamic year has its own mini-formula that computes the year's value instead of using the static `years` map:

```typescript
interface DynamicYear {
  year: number;
  formula: DynamicYearFormulaPart[];
}

interface DynamicYearFormulaPart {
  formula: (number | string)[];
}
```

Numeric tokens inside dynamic year formulas are **not** node IDs. They are special codes:

| Token | Meaning |
|-------|---------|
| `1` | Node's `defaultGrowthPercentage` |
| `2` | Project's `defaultGrowthPercentage` |
| `3` | Scenery value at the project's `defaultYear` |
| `4` | Scenery value at the previous year (current year - 1) |

### ProjectData

Minimal project metadata required by the formula engine:

```typescript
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

Output format for computed VARIABLE node values:

```typescript
interface CalculatedScenery {
  name: string;                              // Scenery name
  years: Record<string, number | null>;      // Computed values per year
}
```

### DistributionShape

Parameters for probability distributions used in Monte Carlo simulation. A union-style object that carries all possible distribution parameters (mean, stDev, min, max, mode, rate, lambda, trials, probability, alpha, beta, form, scale, population, success), with an open index signature for extensibility.

---

## Parser

Defined in `parser.ts`. The parser is responsible for building the node lookup structure and recursively resolving formula token arrays into concrete numeric values.

### buildNodeMap

```typescript
function buildNodeMap(nodes: NodeWithSceneries[]): Map<number, NodeWithSceneries>
```

Converts a flat array of nodes into a `Map<number, NodeWithSceneries>` for O(1) lookups by node ID. This map is the primary data structure passed to all resolution functions.

### resolveFormulaValue

```typescript
function resolveFormulaValue(
  formula: Formula,
  sceneryName: string,
  year: string,
  nodeMap: NodeMap,
  project: ProjectData,
  visited?: Set<number>
): number | null
```

The core resolution function. Walks the formula token array and resolves each token:

1. **String tokens**: passed through as-is (operators, parentheses, etc.)
2. **Numeric tokens (node IDs)**: looked up in the node map, then:
   - **CONSTANT node**: retrieves the value from `scenery.years[year]`, applying dynamic year resolution first via `resolveDynamicYears`.
   - **VARIABLE node**: recursively calls `resolveFormulaValue` on that node's own formula.
   - **Missing node**: substitutes `"0"`.

**Circular reference protection**: The `visited` parameter (a `Set<number>`) tracks which node IDs are currently being resolved in the call stack. If a node ID is encountered that already exists in `visited`, it short-circuits with `"0"` instead of recursing infinitely. The node ID is added to `visited` before recursion and removed after, so the same node can be referenced by multiple independent branches of the formula tree without false positives.

After all tokens are resolved to strings, they are joined with spaces into an expression string and passed to `evaluateExpression`.

### resolveDynamicYears

```typescript
function resolveDynamicYears(
  baseYears: Record<string, number>,
  dynamicYears: DynamicYear[] | null,
  node: NodeWithSceneries,
  project: ProjectData
): Record<string, number>
```

Takes the static year values from a scenery and overlays any dynamic year overrides. For each `DynamicYear` entry:

1. Iterates over each `DynamicYearFormulaPart` in the formula array.
2. Calls `processFormulaParts` to resolve the special numeric tokens (1-4) into their concrete values and concatenate with string tokens.
3. Applies `applyRegularExpressions` to handle implicit multiplication and null substitution.
4. Evaluates the resulting expression string.
5. Writes the result back into the years map, which means later dynamic years can reference earlier ones via token `4` (previous year value).

Returns a new `Record<string, number>` -- the original `baseYears` is not mutated.

### processFormulaParts

Internal helper. Maps each token in a dynamic year formula part:

- Token `1` maps to `node.defaultGrowthPercentage ?? 0`
- Token `2` maps to `project.defaultGrowthPercentage ?? 0`
- Token `3` maps to `years[project.defaultYear] ?? 0`
- Token `4` maps to `years[currentYear - 1] ?? 0` (only if `defaultYear < prevYear`)
- String tokens are concatenated directly.

### applyRegularExpressions

Internal helper. Post-processes a formula string with two transformations:

1. **Implicit multiplication**: Converts patterns like `5(3+2)` into `5*(3+2)` and `)(` into `)*(`. Runs up to 10 passes to handle nested cases.
2. **Null handling**: Replaces `*null` and `/null` with `*1` to prevent arithmetic errors when referenced values are missing.

### computeCalculatedValues

```typescript
function computeCalculatedValues(
  node: NodeWithSceneries,
  project: ProjectData,
  nodeMap: NodeMap
): CalculatedScenery[]
```

High-level convenience function. For a VARIABLE node, iterates over all scenery names and all years in the project range, calling `resolveFormulaValue` for each combination. Returns an array of `CalculatedScenery` objects (one per scenery).

Returns an empty array if the node is CONSTANT or has no formula.

### resolveFormulaDisplay

```typescript
function resolveFormulaDisplay(formula: Formula | null, nodeMap: NodeMap): string
```

Produces a human-readable formula string by replacing numeric node ID tokens with node names. Used in the UI to display formulas. Does not evaluate anything -- purely cosmetic.

---

## Evaluator

Defined in `evaluator.ts`. A thin wrapper around `mathjs` that handles edge cases specific to the formula token system.

### evaluateExpression

```typescript
function evaluateExpression(expression: string): number | null
```

Evaluation pipeline:

1. **Implicit multiplication**: `5(3+2)` becomes `5*(3+2)`. Uses a regex loop (up to 10 passes) matching `(\d)\(` and replacing with `$1*(`.
2. **Adjacent parentheses**: `)(` becomes `)*(`.
3. **Null handling for multiplication/division**: `*null` and `/null` become `*1` (identity element for multiplication). Remaining `null` tokens become `0` (identity element for addition).
4. **Evaluation via mathjs**: The `^` operator is handled natively by mathjs as exponentiation.
5. **Safety checks**: Returns `null` if the result is `NaN`, `Infinity`, or if mathjs throws an error.

Returns `number | null`. The `null` return signals an unevaluable expression (empty, malformed, or producing a non-finite result).

### evaluateBatch

```typescript
function evaluateBatch(expressions: string[]): (number | null)[]
```

Convenience wrapper that maps `evaluateExpression` over an array of expression strings.

---

## Impact Analysis

Defined in `impact.ts`. This module decomposes the change in a tier-0 (root) node's value between two years into per-child-node contributions. The decomposition method depends on the formula's operator structure.

### NodeImpact

Output type for impact results:

```typescript
interface NodeImpact {
  nodeId: number;
  name: string;
  letter: string;     // Single-letter label (A, B, C, ...) for chart display
  oldValue: number;    // Value at year 1
  newValue: number;    // Value at year 2
  impact: number;      // Absolute contribution to tier-0 change
  tier: number;
  percentage: number;  // Share of total tier-0 change (0-100)
}
```

### getNodeValue

```typescript
function getNodeValue(
  node: NodeWithSceneries,
  sceneryName: string,
  year: string,
  nodeMap: Map<number, NodeWithSceneries>,
  project: ProjectData
): number
```

Resolves a single node's value for a given scenery and year. Dispatches to direct scenery lookup (CONSTANT) or `resolveFormulaValue` (VARIABLE). Returns `0` as fallback instead of `null`.

### classifyFormulaOperators

```typescript
function classifyFormulaOperators(formula: Formula):
  "sum-only" | "subtract-only" | "multiply" | "divide" | "mixed"
```

Scans a formula's string tokens to classify the formula's operator structure. This classification determines which impact decomposition algorithm to use:

- **`"sum-only"`**: All operators are `+`, or there are no operators (single-node formula).
- **`"subtract-only"`**: All operators are `-`.
- **`"multiply"`**: All operators are `*` (or a mix of `*` without `+`, `-`, `/`).
- **`"divide"`**: All operators are `/` (or a mix of `/` without `+`, `-`, `*`).
- **`"mixed"`**: Contains both additive (`+`/`-`) and multiplicative/divisive operators.

### calculateMultiplyImpacts

```typescript
function calculateMultiplyImpacts(
  variableData: Array<{nodeId, name, letter, oldValue, newValue, tier}>,
  tier0OldVal: number
): NodeImpact[]
```

Decomposes multiplicative formulas (e.g., `A * B * C`) using a mathematically exact method that accounts for interaction terms.

**Algorithm**:

1. **Direct impacts**: For each variable `i`, compute `(newValue_i - oldValue_i) * product(oldValue_j for j != i)`. This is the first-order effect of changing only variable `i` while holding all others at their old values.

2. **Interaction terms**: For all combinations of 2 or more variables (using `getCombinations`), compute the product of all their changes times the product of all unchanged variables' old values. These are higher-order interaction effects that arise because multiple variables changed simultaneously.

3. **Distribution**: The total interaction term is distributed proportionally to each variable based on the ratio of its absolute direct impact to the total absolute direct impact. If all direct impacts are zero, the interaction is split equally.

4. **Final impact**: `directImpact_i + interactionShare_i`. Percentages are computed relative to the total difference.

### calculateDivideImpacts

```typescript
function calculateDivideImpacts(
  variableData: Array<{nodeId, name, letter, oldValue, newValue, tier}>,
  formula: Formula,
  tier0OldVal: number,
  tier0NewVal: number,
  nodeMap: Map<number, NodeWithSceneries>,
  sceneryName: string,
  year1: string,
  year2: string,
  project: ProjectData
): NodeImpact[]
```

Decomposes formulas containing division using a one-at-a-time (OAT) perturbation approach. For each variable:

1. Computes the tier-0 value with only that variable set to its new value (all others at old values) via `calculateTier0WithOverride`.
2. The impact is the difference between this perturbed tier-0 value and the original tier-0 value.
3. Percentage is computed relative to the total tier-0 change.

This approach does not account for interaction terms but avoids the mathematical complexity of decomposing division with interactions.

### calculateTier0WithOverride

```typescript
function calculateTier0WithOverride(
  tier0: NodeWithSceneries,
  overrideNodeId: number,
  overrideValue: number,
  sceneryName: string,
  year: string,
  nodeMap: Map<number, NodeWithSceneries>,
  project: ProjectData
): number
```

Evaluates the tier-0 formula with one child node's value replaced by a given override. Used by `calculateDivideImpacts` to perform OAT perturbation. Walks the tier-0 formula tokens: if a token matches `overrideNodeId`, substitutes `overrideValue`; otherwise resolves normally via `getNodeValue`.

### getCombinations

```typescript
function getCombinations(n: number, k: number): number[][]
```

Utility that generates all k-element combinations of indices `[0, 1, ..., n-1]`. Used by `calculateMultiplyImpacts` to enumerate interaction groups of size 2 through n.

---

## Constants

Defined in `constants.ts` (also duplicated at `../constants.ts` for top-level re-export).

### OPERATOR_LABELS

```typescript
const OPERATOR_LABELS: Record<string, string>
```

Maps operator strings to their display labels. Currently identity mappings (each operator displays as itself). Includes arithmetic (`+`, `-`, `*`, `/`, `^`), comparison (`==`, `!=`, `>`, `>=`, `<`, `<=`), logical (`&`, `|`), ternary (`?`, `:`), parentheses, and assignment (`=`).

### OPERATORS

```typescript
const OPERATORS: readonly string[]
```

Ordered tuple of all valid operator strings. Used for formula builder UI validation and token classification. Contains the same operators as `OPERATOR_LABELS` keys (excluding `^`).

---

## Module Exports

All public symbols are re-exported through `@ztris/shared` (via `packages/shared/src/index.ts`):

| Symbol | Source |
|--------|--------|
| `FormulaToken`, `Formula`, `CalcItem`, `NodeWithSceneries`, `SceneryData`, `DynamicYear`, `DynamicYearFormulaPart`, `DistributionShape`, `ProjectData`, `CalculatedScenery` | `types.ts` |
| `buildNodeMap`, `resolveFormulaValue`, `resolveDynamicYears`, `computeCalculatedValues`, `resolveFormulaDisplay` | `parser.ts` |
| `evaluateExpression`, `evaluateBatch` | `evaluator.ts` |
| `NodeImpact`, `getNodeValue`, `calculateTier0WithOverride`, `classifyFormulaOperators`, `calculateMultiplyImpacts`, `calculateDivideImpacts`, `getCombinations` | `impact.ts` |
| `OPERATOR_LABELS`, `OPERATORS` | `constants.ts` |
