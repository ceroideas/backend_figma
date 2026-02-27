import type { PageEducation } from "./types";

export const buildEducation: PageEducation = {
  pageSlug: "build",
  title: "Building Your Financial Model",
  subtitle: "Learn how nodes, formulas, and sceneries work together to create powerful models.",
  sections: [
    {
      id: "nodes",
      title: "Nodes",
      content: `## What Are Nodes?

Every financial model in Ztris is built from **nodes** — the fundamental building blocks that represent individual drivers, metrics, or calculations.

### CONSTANT Nodes (Inputs)

Constants are the raw data you feed into your model. Think of them as the knobs and dials:

- **Revenue per unit** — e.g. €50
- **Number of employees** — e.g. 120
- **Tax rate** — e.g. 21%

Each constant holds a value per year, per scenario. You set these directly.

### VARIABLE Nodes (Calculations)

Variables are computed from formulas that reference other nodes. They don't store values — they derive them:

- **Total Revenue** = Units Sold × Price per Unit
- **Operating Profit** = Revenue − COGS − Operating Expenses

Variables can reference both constants and other variables, creating a calculation chain.

### Why This Matters

Separating inputs from calculations keeps your model clean and auditable. When you change an assumption (constant), every dependent calculation (variable) updates automatically.`,
    },
    {
      id: "tree",
      title: "Tree Hierarchy",
      content: `## The Node Tree

Nodes are organized in a **tree structure** where each node can have one parent and multiple children. The tree flows from the bottom up:

\`\`\`
          Total Profit (Tier 0)
         /                    \\
    Revenue (Tier 1)      Costs (Tier 1)
    /        \\            /          \\
 Price    Units      Fixed Costs   Variable Costs
(Tier 2)  (Tier 2)   (Tier 2)      (Tier 2)
\`\`\`

### Tiers

- **Tier 0** — The single top-level result (your KPI). There's exactly one.
- **Tier 1** — Major categories that feed into Tier 0.
- **Tier 2+** — Granular drivers and sub-drivers.

The tree structure determines how values aggregate. Higher-tier nodes compose lower-tier inputs through their formulas.`,
    },
    {
      id: "formulas",
      title: "Formulas",
      content: `## How Formulas Work

Formulas define how a VARIABLE node calculates its value. They are sequences of **tokens** — node references and operators:

| Token | Meaning |
|-------|---------|
| \`[Node ID]\` | Replaced with that node's value |
| \`+\` | Addition |
| \`-\` | Subtraction |
| \`×\` | Multiplication |
| \`÷\` | Division |

### Example

For "Total Revenue = Price × Units":

The formula references the **Price** node and the **Units** node, joined by the multiplication operator.

### Recursive Resolution

When a formula references another VARIABLE node, that node's formula is resolved first. This creates a chain of calculations from raw constants up to the Tier-0 result — all computed in the correct order automatically.

### Tips

- Use **addition** for combining similar categories (Revenue + Other Income)
- Use **multiplication** for rate × volume calculations (Price × Units)
- Use **subtraction** for net calculations (Revenue − Costs)
- Use **division** for ratios and margins (Profit ÷ Revenue)`,
    },
    {
      id: "sceneries",
      title: "Sceneries",
      content: `## Sceneries (Scenarios)

A **scenery** is a complete set of values for all your constant nodes across all years. Think of it as a "what-if" version of your model.

### Why Use Multiple Sceneries?

| Scenery | Purpose |
|---------|---------|
| **Base Case** | Your best-estimate assumptions |
| **Optimistic** | What if things go better than expected? |
| **Pessimistic** | What if things go worse? |
| **Budget** | The approved plan |

Each scenery assigns different values to the same constants. The model structure (tree + formulas) stays the same — only the inputs change.

### Comparing Sceneries

Use the **Scenario** page to see sceneries side-by-side and run sensitivity analysis. Use **Unite** charts on the Build page to visualize how different sceneries affect each node.`,
    },
  ],
  crystalBallNote: "In Oracle Crystal Ball, CONSTANT nodes are called **Assumptions** (cells with probability distributions) and the Tier-0 node is called a **Forecast** (the cell you want to predict). Ztris adds multi-year support and tree visualization that Crystal Ball handles through Excel cell references.",
};
