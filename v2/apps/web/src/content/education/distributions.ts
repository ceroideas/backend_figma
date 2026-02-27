import type { PageEducation } from "./types";

export const distributionsEducation: PageEducation = {
  pageSlug: "distributions",
  title: "Probability Distributions",
  subtitle: "Choose the right distribution for each uncertain input in your model.",
  sections: [
    {
      id: "choosing",
      title: "Choosing a Distribution",
      content: `## How to Choose the Right Distribution

The distribution you assign to a constant determines how random values are sampled during Monte Carlo simulation. The right choice depends on **what you know** about the uncertainty.

### The Decision Framework

Ask yourself these questions:

| Question | If Yes → |
|----------|---------|
| Do I know the min and max, and a most likely value? | **Triangular** or **PERT** |
| Is the value equally likely anywhere in a range? | **Uniform** |
| Do I have historical data with a known average and spread? | **Normal** or **Lognormal** |
| Am I modeling count data (number of events)? | **Poisson** or **Binomial** |
| Am I modeling time between events? | **Exponential** |
| Do I have expert estimates of percentiles? | **PERT** |

### When in Doubt

If you're unsure, **Triangular** is a safe default. You only need three numbers: minimum, most likely, and maximum. It's intuitive and widely accepted in business contexts.`,
    },
    {
      id: "continuous",
      title: "Continuous Distributions",
      content: `## Continuous Distributions

These produce any value within their range (including decimals).

### Normal (Gaussian)

**Parameters**: Mean (μ), Standard deviation (σ)

> *"Values cluster around the average, with symmetric tails."*

- Use for: Measurement errors, heights, well-understood processes
- Example: Revenue growth rate with mean 5% and std dev 2%
- Shape: The classic bell curve
- Note: Can produce negative values — use Lognormal if negatives are impossible

### Triangular

**Parameters**: Minimum, Mode (most likely), Maximum

> *"I know the range and my best guess."*

- Use for: Expert estimates, cost projections, duration estimates
- Example: Project cost — min €80K, most likely €100K, max €150K
- Shape: Triangle — peaks at the mode, drops to zero at min/max
- Most popular distribution in financial modeling for its simplicity

### Uniform

**Parameters**: Minimum, Maximum

> *"Any value in the range is equally likely."*

- Use for: Unknown preferences, exchange rates in a band, random selection
- Example: Customer arrival time between 9:00 and 17:00
- Shape: Flat rectangle — all values equally probable

### Lognormal

**Parameters**: Mean (μ), Standard deviation (σ) of the log

> *"Always positive, with a right skew."*

- Use for: Stock prices, income distributions, insurance claims
- Example: Individual transaction sizes — most are small, few are very large
- Shape: Skewed right — long tail toward high values

### Beta

**Parameters**: Alpha (α), Beta (β)

> *"Flexible shape bounded between 0 and 1."*

- Use for: Probabilities, percentages, conversion rates
- Example: Click-through rate, defect rate, market share
- Shape: Varies dramatically based on α and β

### Exponential

**Parameters**: Rate (λ)

> *"Time between independent random events."*

- Use for: Time to failure, time between customer arrivals
- Example: Average 30 minutes between support calls (λ = 2 per hour)
- Shape: Steep decline from left — short times are most common

### Weibull

**Parameters**: Shape (k), Scale (λ)

> *"Flexible lifetime distribution."*

- Use for: Product lifetime, reliability analysis, wind speeds
- Example: Time until equipment failure with aging effects
- Shape: Varies — can mimic Normal, Exponential, or Rayleigh`,
    },
    {
      id: "discrete",
      title: "Discrete Distributions",
      content: `## Discrete Distributions

These produce whole numbers only (counts).

### Poisson

**Parameters**: Rate (λ)

> *"How many events in a fixed period?"*

- Use for: Number of defects, customer arrivals, insurance claims per year
- Example: Average 3 server outages per month
- Shape: Peaks near λ, skewed right for small λ

### Binomial

**Parameters**: Trials (n), Probability (p)

> *"How many successes in n attempts?"*

- Use for: Pass/fail outcomes, conversion counts, defective items in a batch
- Example: Out of 100 leads, each has a 15% chance of converting
- Shape: Approximately Normal for large n

### Geometric

**Parameters**: Probability (p)

> *"How many trials until the first success?"*

- Use for: Number of calls until a sale, attempts until a process works
- Example: Each cold call has a 5% success rate — how many until a sale?
- Shape: Steep decline — most results are in the first few trials

### Hypergeometric

**Parameters**: Population (N), Successes in population (K), Sample size (n)

> *"Drawing without replacement."*

- Use for: Quality sampling, lottery odds, audit sampling
- Example: 3 defective items in a batch of 100, drawing 10 — how many defective?
- Shape: Similar to Binomial but accounts for finite population`,
    },
    {
      id: "condition-matching",
      title: "Condition Matching",
      content: `## Condition-Matching Guide

Match your situation to find the best distribution:

### "I know the range and best guess"
→ **Triangular** (simple) or **PERT** (smoother, less emphasis on extremes)

### "Values are symmetric around an average"
→ **Normal** (can go negative) or **Beta** with α=β (bounded 0-1)

### "Values are always positive and right-skewed"
→ **Lognormal** (unbounded) or **Weibull** (bounded)

### "Any value in the range is equally likely"
→ **Uniform**

### "I'm modeling a rate or probability (0-100%)"
→ **Beta** (most flexible for bounded percentages)

### "I'm counting events per period"
→ **Poisson** (independent events) or **Binomial** (fixed number of trials)

### "I'm modeling time between events"
→ **Exponential** (constant failure rate) or **Weibull** (changing failure rate)

### "I'm modeling time to failure with aging"
→ **Weibull** with shape > 1

### "I only have expert opinions"
→ **PERT** — ask experts for pessimistic, most likely, and optimistic values. PERT weights the most likely value more heavily than Triangular, giving smoother and more realistic distributions.`,
    },
  ],
  crystalBallNote: "Oracle Crystal Ball supports 22+ distributions with a **Distribution Gallery** and **fit-to-data** feature. Ztris supports the 11 most commonly used distributions in financial modeling. Crystal Ball's condition-matching wizard inspired the framework above.",
};
