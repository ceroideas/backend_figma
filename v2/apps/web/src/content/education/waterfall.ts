import type { PageEducation } from "./types";

export const waterfallEducation: PageEducation = {
  pageSlug: "waterfall",
  title: "Waterfall Charts",
  subtitle: "Visualize how individual drivers bridge the gap between two values.",
  sections: [
    {
      id: "reading-waterfall",
      title: "Reading Waterfall Charts",
      content: `## Reading a Waterfall Chart

A waterfall chart (also called a **bridge chart**) shows how a starting value transforms into an ending value through a series of incremental changes.

### The Structure

\`\`\`
Start  [+Driver A]  [+Driver B]  [−Driver C]  End
████   ██████████   ████████     ██████████   ████
\`\`\`

- **First bar** — Starting value (e.g., Year 1 total)
- **Green bars** — Positive contributions (increases)
- **Red bars** — Negative contributions (decreases)
- **Last bar** — Ending value (e.g., Year 2 total)

### How to Read It

Follow the chart left to right. Each colored bar shows one driver's impact:

1. Start at the Year 1 value
2. Add each positive bar
3. Subtract each negative bar
4. Arrive at the Year 2 value

The bars are ordered by absolute impact — the biggest movers appear first.`,
    },
    {
      id: "increments-vs-totals",
      title: "Increments vs. Totals",
      content: `## Increments vs. Totals

### Increment Bars (Floating)

Most bars in the waterfall are **increments** — they float above or below the running total:

- They show the **change** caused by each driver
- Their height represents the **magnitude** of the change
- Their position connects to the previous bar's endpoint

### Total Bars (Grounded)

The first and last bars are **totals** — they start from zero:

- They show the **absolute values** at each point in time
- They provide the reference frame for the entire bridge

### What the Heights Mean

| Bar Height | Interpretation |
|-----------|---------------|
| Very tall positive | This driver was a major growth contributor |
| Very tall negative | This driver was a major drag |
| Short bar | This driver had minimal impact |
| Many small bars | Change was distributed across many drivers |`,
    },
    {
      id: "driver-selection",
      title: "Driver Selection",
      content: `## Choosing Which Drivers to Show

By default, the waterfall shows all drivers that changed between the two years. You can customize this via the **Configure** button.

### When to Filter Drivers

- **Too many bars** — If you have 20+ drivers, the chart becomes hard to read. Show the top 5-10 by impact.
- **Focus on category** — Show only revenue drivers, only cost drivers, etc.
- **Immaterial items** — Hide drivers whose impact is < 1% of the total change.

### Grouping Strategy

Consider your audience:

| Audience | Show |
|----------|------|
| **Board / C-level** | Top 3-5 drivers only |
| **Department heads** | All drivers in their domain |
| **Analysts** | Full detail, all drivers |`,
    },
    {
      id: "bridge-analysis",
      title: "Bridge Analysis",
      content: `## Bridge Analysis in Practice

A waterfall chart is most powerful as a **communication tool**. Here's how to use it effectively.

### The "So What?" Test

For each bar, ask: *"So what should we do about this?"*

- **Large positive bar (Price +€500K)** → "Our pricing strategy is working — consider further increases."
- **Large negative bar (Volume −€300K)** → "We're losing customers — investigate churn."
- **Unexpected bar** → "We didn't plan for this — understand why."

### Year-Over-Year vs. Budget Variance

The same waterfall technique works for:

| Comparison | Start | End |
|-----------|-------|-----|
| **YoY Change** | Last year actual | This year actual |
| **Budget Variance** | Budget | Actual |
| **Scenario Comparison** | Base case | Alternative case |

### Presentation Tips

- Always label the start and end values clearly
- Order bars by absolute magnitude (biggest first)
- Use consistent colors (green = positive, red = negative)
- Add a subtitle explaining what years/scenarios are being compared`,
    },
  ],
  crystalBallNote: "Crystal Ball doesn't include a built-in waterfall chart. This type of variance bridge analysis is typically done manually in Excel or with add-ins. Ztris auto-generates the waterfall from your model's interaction analysis.",
};
