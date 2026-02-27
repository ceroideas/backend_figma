import type { PageEducation } from "./types";

export const simulateEducation: PageEducation = {
  pageSlug: "simulate",
  title: "Monte Carlo Simulation",
  subtitle: "Understand how random sampling reveals the range of possible outcomes.",
  sections: [
    {
      id: "what-is-monte-carlo",
      title: "What Is Monte Carlo?",
      content: `## What Is Monte Carlo Simulation?

Monte Carlo simulation is a technique that uses **random sampling** to understand the range of possible outcomes for a decision.

Instead of asking *"What's the single best estimate?"*, Monte Carlo asks *"What are ALL the things that could happen, and how likely is each?"*

### The Core Idea

1. You define **which inputs are uncertain** (the active nodes)
2. Each uncertain input has a **probability distribution** (Normal, Triangular, etc.)
3. The simulation runs your model **thousands of times**, each time drawing random values from those distributions
4. The result is a **distribution of outcomes** — not one answer, but a picture of all possible answers

### A Simple Example

Imagine you're estimating project profit:

- Revenue could be anywhere from €80K to €120K (most likely €100K)
- Costs could be anywhere from €60K to €90K (most likely €70K)

A single estimate gives you: Profit = €100K − €70K = **€30K**

Monte Carlo gives you: *"There's a 90% chance profit falls between €15K and €50K, with a median of €32K."*

That's much more useful for decision-making.`,
    },
    {
      id: "iterations",
      title: "Iterations",
      content: `## How Many Iterations?

Each **iteration** is one run of your model with randomly sampled inputs. More iterations = more stable results.

| Iterations | Quality | Use Case |
|-----------|---------|----------|
| 100 | Rough sketch | Quick sanity check |
| 1,000 | Good | Most analyses |
| 5,000 | Very good | Important decisions |
| 10,000+ | Excellent | Published reports |

### Why Not Always Use 10,000?

More iterations take longer to compute. For most financial models, **1,000 iterations** give results that are stable enough — running more won't meaningfully change the percentiles.

### Convergence

You know you have enough iterations when running the simulation again gives you nearly identical percentile values. If P50 changes by more than 1-2% between runs, consider using more iterations.`,
    },
    {
      id: "reading-results",
      title: "Reading Results",
      content: `## Reading the Histogram

The histogram shows how often each outcome range occurred across all iterations.

- **Tall bars** = outcomes that happened frequently (more likely)
- **Short bars** = outcomes that happened rarely (less likely)
- **Width of the distribution** = how uncertain the outcome is

A narrow, tall histogram means you're fairly certain about the result. A wide, flat histogram means high uncertainty.

## Key Statistics

| Statistic | What It Tells You |
|-----------|-------------------|
| **Mean** | Average of all outcomes |
| **Median (P50)** | The middle outcome — 50% chance of being above or below |
| **Std Deviation** | How spread out the outcomes are |
| **90% Range** | The interval containing 90% of outcomes (P5 to P95) |
| **Min / Max** | The extreme outcomes observed |

### Mean vs. Median

For symmetric distributions (like Normal), mean ≈ median. For skewed distributions, they diverge. The **median** is usually more useful for decision-making because it represents the "typical" outcome.`,
    },
    {
      id: "percentiles",
      title: "Percentiles",
      content: `## Understanding Percentiles

Percentiles tell you *"What value is exceeded X% of the time?"*

| Percentile | Interpretation |
|-----------|---------------|
| **P10** | 90% chance of exceeding this value (pessimistic threshold) |
| **P25** | 75% chance of exceeding (conservative estimate) |
| **P50** | Equal chance above or below (median / best single estimate) |
| **P75** | 25% chance of exceeding (optimistic estimate) |
| **P90** | 10% chance of exceeding (optimistic threshold) |

### Using Percentiles in Practice

- **Budget planning**: Use P25-P50 to set realistic budgets
- **Risk assessment**: P10 shows what happens in a bad scenario
- **Opportunity sizing**: P90 shows the upside potential
- **Confidence intervals**: P10 to P90 gives an 80% confidence interval

### The P10/P50/P90 Framework

Many organizations use three numbers for planning:

- **P10** = "Things go poorly" → Plan for contingency
- **P50** = "Most likely outcome" → Base your plan here
- **P90** = "Things go well" → Know the upside`,
    },
    {
      id: "active-variables",
      title: "Active Variables",
      content: `## Choosing Active Variables

Not every input needs to be uncertain. **Active variables** are the constants you want to vary during simulation.

### When to Activate a Variable

Activate inputs that are:

- **Genuinely uncertain** — you don't know the exact value
- **Material** — they meaningfully affect the outcome
- **Independent** — they aren't perfectly correlated with other inputs

### When NOT to Activate

Keep these as fixed constants:

- **Known values** — contractual prices, fixed tax rates
- **Immaterial inputs** — office supply budgets in a €10M model
- **Highly correlated pairs** — activating both can overstate uncertainty

### Start Simple

Begin with 2-3 of the most uncertain, material inputs. Run the simulation. Then add more variables and see how the distribution changes. This helps you understand which inputs really drive uncertainty.`,
    },
  ],
  crystalBallNote: "In Oracle Crystal Ball, active variables are called **Assumptions** and are defined by right-clicking a cell and selecting 'Define Assumption'. The histogram is called a **Forecast Chart**. Ztris runs simulations client-side for instant results, while Crystal Ball processes them within Excel.",
};
