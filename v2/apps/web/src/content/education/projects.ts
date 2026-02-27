import type { PageEducation } from "./types";

export const projectsEducation: PageEducation = {
  pageSlug: "projects",
  title: "Getting Started",
  subtitle: "Everything you need to build your first financial model in Ztris.",
  sections: [
    {
      id: "what-is-modeling",
      title: "What Is Financial Modeling?",
      content: `## What Is Financial Modeling?

A financial model is a structured representation of a business situation that lets you explore outcomes, test assumptions, and make better decisions.

### Why Build Models?

| Without a Model | With a Model |
|----------------|-------------|
| "I think revenue will be €1M" | "Revenue is Price × Units × Channels, and each has a range" |
| One number, one guess | A framework that shows what drives the result |
| Can't answer "what if?" | Change any input and see the cascading effect |
| Hard to communicate | Visual tree shows relationships clearly |

### What Makes Ztris Different?

Traditional financial modeling happens in spreadsheets — formulas hidden in cells, structure invisible, risk of broken links.

Ztris makes the structure **visible** through a node tree, the uncertainty **quantifiable** through Monte Carlo simulation, and the analysis **automatic** through built-in decomposition tools.`,
    },
    {
      id: "project-setup",
      title: "Project Setup",
      content: `## Setting Up a Project

### Step 1: Name & Year Range

Every project has:
- **Name** — descriptive title (e.g., "Q1 Revenue Forecast 2025")
- **Year range** — the time horizon (e.g., 2024–2028)
- **Default year** — the base year for calculations

### Step 2: Create Sceneries

Start with one scenery (your base case). You can always add more later:
- **Base Case** — your best-estimate assumptions
- **Optimistic** — favorable conditions
- **Pessimistic** — unfavorable conditions

### Step 3: Build the Node Tree

Go to the **Build** page and create your first tree:

1. Start with the **Tier-0 node** — your ultimate output (e.g., Total Profit)
2. Add **child nodes** for major categories (Revenue, Costs)
3. Break categories into **drivers** (Price, Volume, Fixed Costs, etc.)
4. Set **constant values** for each input per year

### Step 4: Define Formulas

For each Variable node, create a formula that combines its children:
- Revenue = Price × Units
- Total Profit = Revenue − Total Costs

### Step 5: Assign Distributions

For uncertain inputs, assign probability distributions:
- Don't know the exact price? → Triangular(€45, €50, €55)
- Volume is hard to predict? → Normal(1000, 100)`,
    },
    {
      id: "workflow",
      title: "Recommended Workflow",
      content: `## Recommended Workflow

### 1. Build → 2. Inspect → 3. Simulate → 4. Decide

| Step | Page | What You Do |
|------|------|------------|
| **Build** | Build | Create nodes, set values, define formulas |
| **Inspect** | Inspect | Analyze year-over-year drivers |
| **Scenario** | Scenario | Stress-test with what-if analysis |
| **Simulate** | Simulate | Run Monte Carlo for probability estimates |
| **Visualize** | Waterfall | Communicate results with bridge charts |

### Iterative Refinement

Models evolve. The typical cycle:

1. Build a simple model (5-10 nodes)
2. Review with stakeholders
3. Add detail where needed
4. Run simulations to understand uncertainty
5. Present findings with waterfall charts
6. Update assumptions as new data arrives

### Common Pitfalls

- **Over-engineering** — Start simple. You can always add nodes later.
- **Skipping distributions** — If you're unsure about a value, model the uncertainty.
- **Ignoring interactions** — Use the Inspect page to understand multiplicative effects.
- **Too few iterations** — Use at least 1,000 iterations for stable results.`,
    },
    {
      id: "tips",
      title: "Tips & Best Practices",
      content: `## Tips & Best Practices

### Naming Conventions

- Use descriptive names: "Unit Price (€)" not "Input 1"
- Include units: "Revenue (€K)" or "Growth Rate (%)"
- Be consistent across nodes

### Model Structure

- Keep trees **balanced** — avoid one branch with 20 nodes and another with 2
- Use **meaningful tiers** — Tier 1 should be your major P&L categories
- Every constant should be something you can **actually estimate or research**

### Working with Sceneries

- Always maintain a **Base Case** scenery
- Name sceneries clearly: "2025 Budget" not "Scenario 2"
- Use scenario comparison before simulation to catch obvious errors

### Collaboration

- Models are personal to your account
- Export JSON from the Build page to share model structure
- Use waterfall charts in presentations — they communicate more than tables of numbers`,
    },
  ],
  crystalBallNote: "Oracle Crystal Ball works as an Excel add-in — your model lives in a spreadsheet. Ztris provides a dedicated modeling environment with visual tree building. If you're coming from Crystal Ball, think of Constants as Assumptions and the Tier-0 node as your Forecast cell.",
};
