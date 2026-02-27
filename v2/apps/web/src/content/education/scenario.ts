import type { PageEducation } from "./types";

export const scenarioEducation: PageEducation = {
  pageSlug: "scenario",
  title: "Scenario & Sensitivity Analysis",
  subtitle: "Explore what-if questions and stress-test your assumptions.",
  sections: [
    {
      id: "what-if",
      title: "What-If Analysis",
      content: `## What-If Analysis

What-if analysis answers questions like:

- *"What happens to profit if we raise prices by 10%?"*
- *"How sensitive is our margin to raw material costs?"*
- *"If we hire 5 more people, does revenue growth offset the cost?"*

### Scenario vs. Sensitivity

| Approach | What It Does | When to Use |
|----------|-------------|-------------|
| **Scenario** | Change multiple inputs at once | Full "alternative world" planning |
| **Sensitivity** | Change one input, hold others fixed | Understand individual driver importance |

### Scenarios in Ztris

A scenario (scenery) is a complete set of values for all constants. Use the sensitivity grid on this page to stress-test individual inputs within a chosen scenario.`,
    },
    {
      id: "sensitivity-grid",
      title: "Sensitivity Grid",
      content: `## The Sensitivity Grid

The sensitivity grid shows how the Tier-0 result changes as you vary **one or two** inputs.

### One-Variable Sensitivity

Select one constant node. The grid shows:

| Price | -20% | -10% | Base | +10% | +20% |
|-------|------|------|------|------|------|
| **Result** | €80K | €90K | €100K | €110K | €120K |

This tells you the result is **linearly sensitive** to price — every 10% price change produces a €10K result change.

### Two-Variable Sensitivity

Select two constant nodes. The grid becomes a matrix:

| | Units -20% | Units Base | Units +20% |
|---|-----------|-----------|-----------|
| **Price -10%** | €72K | €90K | €108K |
| **Price Base** | €80K | €100K | €120K |
| **Price +10%** | €88K | €110K | €132K |

This reveals **interaction effects** — the corners of the matrix show outcomes where both inputs move simultaneously.

### Reading the Grid

- **Diagonal pattern** (top-left to bottom-right darker) → Both inputs move the result in the same direction
- **High variation** → The result is very sensitive to these inputs
- **Low variation** → These inputs don't matter much — focus elsewhere`,
    },
    {
      id: "growth-testing",
      title: "Growth Stress Testing",
      content: `## Growth Stress Testing

Growth testing applies a uniform percentage change to selected constants and projects the effect across all years.

### How It Works

1. Select the constants you want to stress-test
2. Choose a growth percentage (e.g., +10%)
3. The system creates a modified scenario where those constants grow by that percentage each year

### When to Use This

- **Revenue planning**: "What if our market grows 15% annually?"
- **Cost pressure**: "What if inflation pushes costs up 5% per year?"
- **Headcount planning**: "What if we grow the team by 20% each year?"

### Growth vs. Scenario

| Growth Test | Scenario |
|------------|----------|
| Same % applied to selected inputs | Exact values for every input |
| Quick exploration | Detailed planning |
| "What if everything grows X%?" | "Here's my specific alternative plan" |`,
    },
    {
      id: "scenario-vs-simulation",
      title: "Scenario vs. Monte Carlo",
      content: `## When to Use Scenario vs. Monte Carlo

Both tools handle uncertainty, but they answer different questions.

### Use Scenario Analysis When…

- You have **specific alternative plans** to compare
- You want to answer **"What if X happens?"**
- You need exact numbers for **budgets and forecasts**
- You're presenting **2-4 specific cases** to stakeholders

### Use Monte Carlo When…

- You want to understand the **full range** of outcomes
- You need **probability estimates** ("What's the chance of profit > €1M?")
- Multiple inputs are uncertain **simultaneously**
- You want **percentile-based planning** (P10/P50/P90)

### Using Both Together

The most powerful approach combines both:

1. Create scenarios for your main cases (Base, Optimistic, Pessimistic)
2. Run Monte Carlo on each scenario to understand the uncertainty **within** each case
3. Use the percentiles to set realistic ranges around each scenario`,
    },
  ],
  crystalBallNote: "Crystal Ball's **Scenario Analysis** is done through Excel's built-in Scenario Manager. Crystal Ball adds the Monte Carlo overlay. Ztris integrates both into a unified workflow where scenarios and simulations share the same model structure.",
};
