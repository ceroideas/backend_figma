import type { PageEducation } from "./types";

export const inspectEducation: PageEducation = {
  pageSlug: "inspect",
  title: "Interaction Analysis",
  subtitle: "Decompose year-over-year changes to understand what drove your results.",
  sections: [
    {
      id: "what-is-decomposition",
      title: "What Is Decomposition?",
      content: `## Year-Over-Year Decomposition

Decomposition answers the question: *"My result changed from €100K to €115K — which drivers caused that €15K increase, and by how much?"*

### Why This Matters

A single number (+15%) hides crucial information:
- Did revenue go up while costs stayed flat?
- Did both revenue and costs increase, but revenue more?
- Did a small price increase combine with higher volume to create a large effect?

Decomposition breaks the total change into **individual driver contributions**, so you can see exactly what happened and why.

### How It Works

1. Select **two years** to compare
2. The system identifies every driver (constant node) that changed between those years
3. For each driver, it calculates the **isolated impact** on the Tier-0 result
4. The sum of all impacts equals the total change`,
    },
    {
      id: "additive-vs-multiplicative",
      title: "Additive vs. Multiplicative",
      content: `## Formula Types and Impact Calculation

The way impacts are calculated depends on how the formula combines its inputs.

### Additive Formulas (A + B − C)

When a formula uses only addition and subtraction, each input's contribution is straightforward:

> Impact of A = A(year2) − A(year1)

There are no interaction effects. Each driver's impact is independent.

### Multiplicative Formulas (A × B)

When a formula uses multiplication, **interaction effects** arise. If both Price and Volume change:

| Component | Calculation |
|-----------|-------------|
| Price effect | ΔPrice × Volume(year1) |
| Volume effect | Price(year1) × ΔVolume |
| **Interaction** | ΔPrice × ΔVolume |

The interaction term represents the *combined* effect — the extra impact that only exists because both inputs changed simultaneously.

### Division Formulas (A ÷ B)

Division creates non-linear relationships. Ztris uses **one-at-a-time perturbation**: change each input individually, hold everything else at year 1 values, and measure the isolated effect on the result.`,
    },
    {
      id: "interaction-effects",
      title: "Interaction Effects",
      content: `## Understanding Interaction Effects

Interaction effects are the "extra" impact that occurs when multiple drivers change simultaneously.

### An Example

Suppose Revenue = Price × Units:

| | Year 1 | Year 2 | Change |
|--|--------|--------|--------|
| Price | €10 | €12 | +€2 |
| Units | 1,000 | 1,200 | +200 |
| **Revenue** | **€10,000** | **€14,400** | **+€4,400** |

Breaking it down:
- Price effect: +€2 × 1,000 = **+€2,000**
- Volume effect: €10 × +200 = **+€2,000**
- Interaction: +€2 × +200 = **+€400**
- Total: €2,000 + €2,000 + €400 = **€4,400** ✓

The €400 interaction means: *"Because BOTH price and volume increased, there's an extra €400 that neither alone would have produced."*

### How Interactions Are Distributed

Ztris distributes interaction effects back to the drivers proportionally to their direct impacts. This gives you a single, intuitive number per driver while still accounting for the full change.`,
    },
    {
      id: "reading-impact-cards",
      title: "Reading Impact Cards",
      content: `## Reading the Impact Cards

Each card shows one driver's contribution to the total change:

- **Driver name** — which constant node changed
- **Impact value (€)** — the absolute contribution to Tier-0
- **Impact percentage (%)** — this driver's share of the total change
- **Direction** — green for positive impact, red for negative
- **Bar width** — visual representation of relative importance

### The Waterfall Connection

The waterfall chart visualizes the same data as a bridge:

\`\`\`
Year 1 → [+Price] → [+Volume] → [−Costs] → Year 2
\`\`\`

Each bar represents one driver's contribution, building from the Year 1 value to the Year 2 value.

### Tips

- **Large positive impacts** → These drivers grew your result
- **Large negative impacts** → These drivers reduced your result
- **Small impacts** → These drivers didn't change much (or don't matter much)
- **Use Configure** to exclude immaterial drivers and focus on what matters`,
    },
  ],
  crystalBallNote: "Oracle Crystal Ball uses **Tornado Charts** for sensitivity analysis, which show one-at-a-time perturbation results. Ztris extends this with true interaction analysis that accounts for multiplicative effects between drivers — something Crystal Ball doesn't decompose automatically.",
};
