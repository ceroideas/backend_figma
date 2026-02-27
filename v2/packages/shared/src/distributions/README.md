# Distributions Library

Probability distribution sampling functions used by the Ztris Monte Carlo simulation engine. Each distribution file exports a `*Sample()` function for generating random variates and a `*Histogram()` function for generating PDF/PMF visualization data.

## Overview

Ztris models financial projections as a tree of nodes. Leaf nodes (type `CONSTANT`) hold deterministic values per year per scenario. During simulation, the user selects which CONSTANT nodes to treat as stochastic -- those nodes sample from a configured probability distribution on every iteration instead of using their fixed value. The tier-0 (root) node's formula is then evaluated thousands of times, building an empirical distribution of outcomes for risk analysis.

All 11 distributions share a common pattern:

- **Sampling function**: Pure function, no state, uses `Math.random()` for uniform variates, returns a single `number`.
- **Histogram function**: Computes the analytical PDF (or PMF for discrete distributions) over a grid of points, returning `{ x: number[]; y: number[] }` for chart rendering.

## Common Interface

Every distribution exports a sampling function with this shape:

```typescript
export function <name>Sample(...params: number[]): number
```

Parameters are always primitive `number` values. The caller (`sampleFromDistribution` in `index.ts`) coerces the `DistributionShape` config object's fields from `number | string` to `number` via `Number(v) || 0` before passing them.

### DistributionShape Type

Defined in `../formula/types.ts`:

```typescript
export interface DistributionShape {
  name: string;          // Distribution identifier (case-insensitive, supports Spanish names)
  mean?: number | string;
  stDev?: number | string;
  min?: number | string;
  max?: number | string;
  mode?: number | string;
  rate?: number | string;
  lambda?: number | string;
  lamda?: number | string;   // Legacy typo, supported for backward compat
  trials?: number | string;
  probability?: number | string;
  alpha?: number | string;
  beta?: number | string;
  form?: number | string;    // Weibull shape parameter (called "form" in legacy code)
  scale?: number | string;
  population?: number | string;
  success?: number | string;
  [key: string]: unknown;
}
```

Fields are typed `number | string` because they arrive from Prisma JSON columns and may be stored as either type.

---

## Distribution Reference

### 1. Uniform

**File**: `uniform.ts`

**Function**: `uniformSample(min: number, max: number): number`

**Algorithm**: Linear transform of a single uniform variate.
```
X = min + U * (max - min),  where U ~ Uniform(0, 1)
```

**Parameters**:
| Parameter | Type   | Constraints          | Description                |
|-----------|--------|----------------------|----------------------------|
| `min`     | number | `min < max`          | Lower bound (inclusive)    |
| `max`     | number | `max > min`          | Upper bound (exclusive)    |

**Edge cases**: If `min == max`, always returns that value. If `min > max`, returns values outside the intended range (no runtime guard).

**Dispatcher names**: `"uniform"`, `"uniforme"` (Spanish)

**Financial modeling use**: Equal-likelihood scenarios where any value in a range is equally plausible. Useful when you have hard bounds but no information about which values are more likely -- e.g., a regulatory fee that will be set somewhere between two known limits.

---

### 2. Normal (Gaussian)

**File**: `normal.ts`

**Function**: `normalSample(mean: number, stDev: number): number`

**Algorithm**: Box-Muller transform. Generates two independent uniform variates and transforms them into a standard normal variate, then scales/shifts.
```
Z = sqrt(-2 * ln(U1)) * cos(2 * pi * U2)
X = mean + stDev * Z
```

Only one of the two Box-Muller outputs is used per call (the cosine component).

**Parameters**:
| Parameter | Type   | Constraints          | Description                |
|-----------|--------|----------------------|----------------------------|
| `mean`    | number | any                  | Center of the distribution |
| `stDev`   | number | `> 0` (defaults to 1 if 0/falsy) | Standard deviation |

**Edge cases**: If `stDev` is 0 or falsy, the dispatcher defaults it to 1. The Box-Muller transform produces `NaN` if `U1 == 0` (because `log(0) == -Infinity`), but this has probability 0 with `Math.random()`.

**Dispatcher names**: `"normal"`, `"gaussian"`

**Financial modeling use**: The default choice for most continuous uncertain quantities. Revenue growth rates, cost estimates, market returns -- any metric where deviations from a central estimate are roughly symmetric and you can estimate a standard deviation.

---

### 3. Exponential

**File**: `exponential.ts`

**Function**: `exponentialSample(rate: number): number`

**Algorithm**: Inverse transform sampling.
```
X = -rate * ln(1 - U)
```

Note: In this implementation, `rate` is used as the *mean* (scale parameter), not the traditional rate parameter (1/mean). The formula `-rate * ln(1-U)` produces samples with `E[X] = rate`.

**Parameters**:
| Parameter | Type   | Constraints          | Description                        |
|-----------|--------|----------------------|------------------------------------|
| `rate`    | number | `> 0` (defaults to 1 if 0/falsy) | Mean of the distribution (scale) |

**Edge cases**: Always returns non-negative values. If `rate <= 0`, behavior is undefined (negative or `NaN` outputs).

**Dispatcher names**: `"exponential"`, `"exponencial"` (Spanish)

**Financial modeling use**: Time-to-event modeling. Time until a customer churns, time between transactions, waiting times for approvals. Appropriate when events occur continuously and independently at a constant average rate.

---

### 4. Triangular

**File**: `triangular.ts`

**Function**: `triangularSample(min: number, mode: number, max: number): number`

**Algorithm**: Inverse CDF method with mode-based branching.
```
f = (mode - min) / (max - min)

if U <= f:
    X = min + sqrt(U * (max - min) * (mode - min))
else:
    X = max - sqrt((1 - U) * (max - min) * (max - mode))
```

**Parameters**:
| Parameter | Type   | Constraints               | Description               |
|-----------|--------|---------------------------|---------------------------|
| `min`     | number | `min <= mode`             | Minimum possible value    |
| `mode`    | number | `min <= mode <= max`      | Most likely value (peak)  |
| `max`     | number | `mode <= max`             | Maximum possible value    |

**Edge cases**: If `min == mode == max`, returns that value. If constraints are violated, `sqrt` of a negative number produces `NaN`.

**Dispatcher names**: `"triangular"`

**Financial modeling use**: When you can estimate a best case, worst case, and most likely case. Very common in project cost estimation, sales forecasting, and PERT analysis. Easier to parameterize than the normal distribution when domain experts think in terms of three-point estimates.

---

### 5. Poisson

**File**: `poisson.ts`

**Function**: `poissonSample(lambda: number): number`

**Algorithm**: Knuth's algorithm. Multiplies uniform variates until the product falls below `e^(-lambda)`.
```
L = e^(-lambda)
k = 0, p = 1
do:
    k += 1
    p *= U
while p > L
return k - 1
```

This is O(lambda) per sample, which is acceptable for moderate lambda values (< ~30). For large lambda, it becomes slow.

**Parameters**:
| Parameter | Type   | Constraints          | Description                        |
|-----------|--------|----------------------|------------------------------------|
| `lambda`  | number | `> 0` (defaults to 1 if 0/falsy) | Expected number of events |

**Edge cases**: For large `lambda` (> ~700), `e^(-lambda)` underflows to 0, causing an infinite loop. The dispatcher also checks for the legacy typo field `lamda`.

**Dispatcher names**: `"poisson"`

**Financial modeling use**: Modeling count data -- number of customer arrivals per period, number of defects, number of insurance claims. Appropriate when events occur independently at a known average rate.

---

### 6. Binomial

**File**: `binomial.ts`

**Function**: `binomialSample(trials: number, probability: number): number`

**Algorithm**: Direct simulation of Bernoulli trials. Loops `trials` times, incrementing a counter each time `U < probability`.

```
successes = 0
for i in 0..trials:
    if U < probability: successes += 1
return successes
```

This is O(trials) per sample.

**Parameters**:
| Parameter     | Type   | Constraints          | Description                        |
|---------------|--------|----------------------|------------------------------------|
| `trials`      | number | `> 0`, integer (defaults to 10) | Number of independent trials |
| `probability` | number | `0 <= p <= 1` (defaults to 0.5) | Success probability per trial |

**Edge cases**: Non-integer `trials` values are handled by the loop condition (`i < trials`), effectively truncating. Probability outside [0, 1] produces nonsensical results.

**Dispatcher names**: `"binomial"`, `"binominal"` (legacy typo from V1)

**Financial modeling use**: Number of successes out of a fixed number of attempts -- e.g., number of deals closed out of N prospects, number of components passing quality control, number of loans defaulting in a portfolio.

---

### 7. Log-Normal

**File**: `lognormal.ts`

**Function**: `lognormalSample(mean: number, stDev: number): number`

**Algorithm**: Box-Muller on the log scale. Converts the user-facing `mean` and `stDev` to log-space parameters, samples a normal variate, then exponentiates.

```
mu = ln(mean)
sigma = stDev / mean
Z = sqrt(-2 * ln(U1)) * cos(2 * pi * U2)
X = exp(mu + sigma * Z)
```

Note: The conversion `mu = ln(mean)` and `sigma = stDev / mean` (coefficient of variation) is an approximation. This treats `mean` as the *median* of the log-normal distribution and `stDev/mean` as the log-space standard deviation.

**Parameters**:
| Parameter | Type   | Constraints          | Description                        |
|-----------|--------|----------------------|------------------------------------|
| `mean`    | number | `> 0`               | Central value (used as exp(mu))    |
| `stDev`   | number | `> 0` (defaults to 1 if 0/falsy) | Dispersion (coefficient of variation proxy) |

**Edge cases**: If `mean <= 0`, `ln(mean)` is `-Infinity` or `NaN`, producing `0` or `NaN` outputs. Always returns positive values when `mean > 0`.

**Dispatcher names**: `"lognormal"`, `"log-normal"`

**Financial modeling use**: Quantities that are always positive and right-skewed -- stock prices, real estate values, income distributions, project durations. Appropriate when percentage changes are normally distributed (multiplicative processes).

---

### 8. Geometric

**File**: `geometric.ts`

**Function**: `geometricSample(probability: number): number`

**Algorithm**: Direct trial simulation. Counts how many uniform variates are needed before one falls below `probability`.

```
count = 0
while U >= probability:
    count += 1
return count + 1
```

Returns the trial number of the first success (1-indexed). This is the "number of trials until first success" convention.

**Parameters**:
| Parameter     | Type   | Constraints          | Description                        |
|---------------|--------|----------------------|------------------------------------|
| `probability` | number | `0 < p <= 1` (defaults to 0.5) | Success probability per trial |

**Edge cases**: If `probability <= 0`, the loop never terminates (infinite loop). If `probability >= 1`, always returns 1. Expected value is `1/p`, so small `p` values produce large samples and long loop times.

**Dispatcher names**: `"geometric"`, `"geometrical"`

**Financial modeling use**: Number of attempts until first success -- e.g., number of sales calls until a deal, number of prototypes until market fit, number of periods until a rare event occurs.

---

### 9. Weibull

**File**: `weibull.ts`

**Function**: `weibullSample(k: number, lambda: number): number`

**Algorithm**: Inverse transform sampling.
```
X = lambda * (-ln(1 - U))^(1/k)
```

**Parameters**:
| Parameter | Type   | Constraints          | Description                        |
|-----------|--------|----------------------|------------------------------------|
| `k`       | number | `> 0` (defaults to 1 if 0/falsy) | Shape parameter (called `form` in DistributionShape) |
| `lambda`  | number | `> 0` (defaults to 1 if 0/falsy) | Scale parameter |

Special cases of `k`:
- `k = 1`: Reduces to exponential distribution with mean `lambda`.
- `k > 1`: Failure rate increases over time (aging).
- `k < 1`: Failure rate decreases over time (infant mortality).

**Edge cases**: If `k == 0`, division by zero in the exponent. If `lambda == 0`, always returns 0.

**Dispatcher names**: `"weibull"`

**Financial modeling use**: Equipment lifetime modeling, time-to-failure analysis, customer lifetime value with varying churn rates. The shape parameter gives flexibility to model both increasing and decreasing hazard rates, unlike the exponential distribution.

---

### 10. Beta

**File**: `beta.ts`

**Function**: `betaSample(alpha: number, beta: number): number`

**Algorithm**: Johnk's algorithm. Generates two uniform variates, transforms them, and accepts the sample if a condition is met; otherwise retries recursively.

```
X = U1^(1/alpha)
Y = U2^(1/beta)
if X + Y <= 1:
    return X / (X + Y)
else:
    retry (recursive call)
```

The acceptance rate depends on `alpha` and `beta`. For large values, the rejection rate can be high, making sampling slower. The file also includes a Lanczos approximation of the gamma function for the histogram PDF computation.

**Parameters**:
| Parameter | Type   | Constraints          | Description                        |
|-----------|--------|----------------------|------------------------------------|
| `alpha`   | number | `> 0` (defaults to 1 if 0/falsy) | First shape parameter |
| `beta`    | number | `> 0` (defaults to 1 if 0/falsy) | Second shape parameter |

**Output range**: Always in [0, 1].

Special cases:
- `alpha = 1, beta = 1`: Uniform(0, 1).
- `alpha > 1, beta > 1`: Unimodal, bell-shaped on [0, 1].
- `alpha < 1, beta < 1`: U-shaped (bimodal at 0 and 1).

**Edge cases**: Recursive retry means potential stack overflow for extreme parameter values where acceptance probability is very low.

**Dispatcher names**: `"beta"`

**Financial modeling use**: Modeling probabilities and proportions -- market share, conversion rates, default rates, recovery rates. Any quantity naturally bounded between 0 and 1. The two shape parameters allow flexible asymmetry.

---

### 11. Hypergeometric

**File**: `hypergeometric.ts`

**Function**: `hypergeometricSample(populationSize: number, successCount: number, draws: number): number`

**Algorithm**: Fisher-Yates shuffle simulation. Constructs an array of `populationSize` elements (first `successCount` marked as 1, rest as 0), performs a full Fisher-Yates shuffle, then counts successes in the first `draws` elements.

```
population = [1, 1, ..., 0, 0, ...]  (successCount ones, rest zeros)
Fisher-Yates shuffle the entire array
return sum of population[0..draws-1]
```

This is O(populationSize) per sample due to the shuffle. Memory usage is also O(populationSize) for the array allocation.

**Parameters**:
| Parameter        | Type   | Constraints                    | Description                        |
|------------------|--------|--------------------------------|------------------------------------|
| `populationSize` | number | `> 0` (defaults to 50)         | Total population size (N)          |
| `successCount`   | number | `0 <= K <= N` (defaults to 10) | Number of success states in population (K) |
| `draws`          | number | `0 <= n <= N` (defaults to 5)  | Number of draws without replacement (n) |

**Edge cases**: Large `populationSize` values allocate large arrays, potentially causing memory issues. If `draws > populationSize`, it is clamped by `Math.min(draws, population.length)`.

**Dispatcher names**: `"hypergeometric"`

**Financial modeling use**: Sampling without replacement -- quality control (defective items in a batch), audit sampling, lottery-style selection. Unlike the binomial, the hypergeometric accounts for a finite population where each draw changes the composition of the remaining pool.

---

## Registration and Dispatch

All distributions are registered in `index.ts` via a single `sampleFromDistribution(config: DistributionShape): number` function. This dispatcher:

1. Normalizes the distribution `name` to lowercase.
2. Matches it against known names in a `switch` statement (including Spanish translations and legacy typos).
3. Coerces each parameter from `number | string` to `number` using `Number(v) || 0`.
4. Calls the appropriate `*Sample()` function with coerced parameters.
5. Applies default values for missing/falsy parameters (e.g., `stDev` defaults to 1, `trials` defaults to 10).

If no distribution name matches, the fallback returns `config.mean` or `config.min` or `0`.

### Name Aliases

| Canonical Name   | Accepted Aliases                          |
|------------------|-------------------------------------------|
| uniform          | `"uniform"`, `"uniforme"`                 |
| normal           | `"normal"`, `"gaussian"`                  |
| exponential      | `"exponential"`, `"exponencial"`          |
| triangular       | `"triangular"`                            |
| poisson          | `"poisson"`                               |
| binomial         | `"binomial"`, `"binominal"`              |
| lognormal        | `"lognormal"`, `"log-normal"`            |
| geometric        | `"geometric"`, `"geometrical"`           |
| weibull          | `"weibull"`                               |
| beta             | `"beta"`                                  |
| hypergeometric   | `"hypergeometric"`                        |

All matching is case-insensitive (the input is lowercased before comparison).

---

## Simulation Engine Integration

The simulation engine (`../simulation/engine.ts`) calls distributions through this pipeline:

1. **Job submission**: A BullMQ job is created with `SimulationConfig` containing `projectId`, `steps` (iteration count), `activeNodeIds` (which CONSTANT nodes to randomize), `sceneryName`, and `year`.

2. **Worker processing** (`packages/worker/src/processors/simulation.processor.ts`): Loads all project nodes from Postgres via Prisma, converts them to typed `NodeWithSceneries[]`, and calls `runSimulation()`.

3. **Iteration loop** (`runSimulation`): For each of the `steps` iterations:
   - Walks the tier-0 node's formula token by token.
   - For each token that references a CONSTANT node:
     - If the node is **not** in `activeNodeIds`: uses the deterministic value (`node.unit`).
     - If the node **is** in `activeNodeIds` and has a `distributionShape`: calls `sampleFromDistribution(node.distributionShape[0])` to get a random sample.
     - If the node **is** in `activeNodeIds` but has no `distributionShape`: falls back to the deterministic value.
   - For VARIABLE node references: recursively evaluates their formulas (which may themselves reference active CONSTANT nodes, triggering further sampling).
   - Joins all parts into an expression string and evaluates it with `evaluateExpression()` (mathjs-based).
   - Records the result in `samples[]` and per-node values in `csvData[]`.

4. **Post-processing**: Computes percentiles (0th through 100th in steps of 10) from the sorted samples array.

5. **Progress reporting**: Every 100 iterations, calls `onProgress(current, total)` which the worker uses to update BullMQ job progress and the database `progress` column (at 10% intervals).

### Data Flow Diagram

```
DistributionShape (Prisma JSON on Node)
    |
    v
sampleFromDistribution(config)    <-- called per active node per iteration
    |
    v
*Sample(param1, param2, ...)      <-- pure function, returns number
    |
    v
evaluateFormulaWithSamples(...)   <-- builds expression string
    |
    v
evaluateExpression(expr)          <-- mathjs evaluation
    |
    v
samples[], csvData[]              <-- aggregated over all iterations
    |
    v
computePercentiles(samples)       <-- sorted array, index-based lookup
```

## Testing

Tests are located in `__tests__/index.test.ts` and use Vitest. Each distribution has statistical tests that verify:

- Output range constraints (e.g., uniform samples within [min, max], beta samples within [0, 1]).
- Integer constraints for discrete distributions (Poisson, Binomial, Geometric, Hypergeometric).
- Sample mean convergence to theoretical mean over 10,000 samples.

The dispatcher is also tested for Spanish name aliases, legacy typos, and the unknown-distribution fallback.
