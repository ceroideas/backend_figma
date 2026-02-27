import type { PageEducation } from "./types";

export const glossaryEducation: PageEducation = {
  pageSlug: "glossary",
  title: "Glossary",
  subtitle: "Key terms and concepts used throughout Ztris.",
  sections: [
    {
      id: "model-structure",
      title: "Model Structure",
      content: `## Model Structure Terms

**Node**
A single element in your financial model. Nodes are either Constants (inputs) or Variables (calculations).

**Constant Node**
An input node whose value you set directly. Constants hold one value per year, per scenery. Also called an "assumption" or "driver."

**Variable Node**
A calculated node whose value is derived from a formula referencing other nodes. Variables don't store values — they compute them on the fly.

**Tier**
A node's depth in the tree. **Tier 0** is the top-level result (your KPI). **Tier 1** nodes feed directly into Tier 0. **Tier 2+** nodes are deeper inputs.

**Tier-0 Node**
The single root node of your model — the ultimate output. Examples: Total Profit, Net Revenue, Portfolio Value.

**Tree**
The hierarchical structure of nodes. Parent nodes combine child node values through formulas. Every model has exactly one Tier-0 node at the top.

**Formula**
A sequence of node references and operators (+, −, ×, ÷) that defines how a Variable node calculates its value.

**Token**
One element in a formula — either a node reference (resolved to a value) or an operator symbol.`,
    },
    {
      id: "scenarios",
      title: "Scenarios & Data",
      content: `## Scenario & Data Terms

**Scenery (Scenario)**
A complete set of values for all constant nodes across all years. Each scenery represents one version of your assumptions (e.g., Base Case, Optimistic, Pessimistic).

**Year Range**
The span of years your model covers (e.g., 2024–2028). Each constant has a value for every year in the range.

**Default Year**
The year used as the reference point for calculations when no specific year is selected.

**Dynamic Years**
Year values that are computed from a formula rather than entered manually. Used when a constant's value follows a pattern (e.g., 5% annual growth).

**Growth Rate**
A percentage applied uniformly to selected constants to project future values. Used in stress testing.`,
    },
    {
      id: "simulation",
      title: "Simulation",
      content: `## Simulation Terms

**Monte Carlo Simulation**
A technique that runs your model thousands of times with randomly sampled inputs to produce a distribution of possible outcomes.

**Iteration**
One complete run of the model with a specific set of randomly drawn values. A simulation with 1,000 steps has 1,000 iterations.

**Active Variable**
A constant node selected to be randomly varied during simulation. Only active variables have their distributions sampled.

**Distribution (Probability Distribution)**
A mathematical function describing how likely different values are. Assigned to constants to define their uncertainty range.

**Sample**
A single random value drawn from a distribution during one iteration. Each active variable produces one sample per iteration.

**Histogram**
A bar chart showing the frequency of outcomes. Taller bars = more common results.

**Percentile**
A value below which a given percentage of outcomes fall. P50 = median (50% of outcomes are below this value).

**P10 / P50 / P90**
The 10th, 50th, and 90th percentiles. P10 is pessimistic, P50 is the median, P90 is optimistic. Together they frame the range of likely outcomes.

**Mean**
The arithmetic average of all simulation outcomes.

**Standard Deviation**
A measure of how spread out the outcomes are. Higher = more uncertainty.

**Convergence**
When adding more iterations no longer changes the results meaningfully. Indicates you have enough samples for stable percentiles.`,
    },
    {
      id: "analysis",
      title: "Analysis",
      content: `## Analysis Terms

**Impact Analysis (Decomposition)**
Breaking down a total change into individual driver contributions. Answers: "Which inputs caused the Tier-0 value to change?"

**Interaction Effect**
The additional impact that occurs when multiple drivers change simultaneously in a multiplicative formula. Not captured by one-at-a-time analysis.

**Waterfall Chart (Bridge Chart)**
A visualization showing how a starting value transforms into an ending value through incremental driver contributions.

**Sensitivity Analysis**
Measuring how much the output changes when one input is varied while others are held constant.

**Sensitivity Grid**
A matrix showing the Tier-0 result for different combinations of one or two input values.

**One-at-a-Time (OAT) Perturbation**
A method where each input is changed individually while all others stay at their base values. Used for division formulas and tornado analysis.

**Tornado Chart**
A horizontal bar chart ranking inputs by their impact on the output. Named for its funnel shape — biggest impacts at the top.

**Variance Decomposition**
Attributing the total change in an output to individual input changes. The mathematical foundation of the Inspect page.

**Year-Over-Year (YoY)**
Comparing values between two consecutive (or selected) years to understand trends and changes.`,
    },
    {
      id: "distributions-glossary",
      title: "Distributions",
      content: `## Distribution Terms

**Normal (Gaussian)**
Bell-curve distribution defined by mean and standard deviation. Symmetric, unbounded.

**Triangular**
Defined by min, mode, and max. Simple and intuitive for expert estimates.

**Uniform**
Equal probability across a range. Defined by min and max only.

**PERT (Program Evaluation and Review Technique)**
Like Triangular but smoother, with more weight on the mode. Uses min, mode, max.

**Lognormal**
Always positive, right-skewed. The log of the values follows a Normal distribution.

**Exponential**
Models time between events. Defined by a rate parameter.

**Poisson**
Counts the number of events in a fixed period. Defined by an average rate.

**Binomial**
Counts successes in a fixed number of trials. Defined by n (trials) and p (probability).

**Beta**
Flexible distribution bounded between 0 and 1. Useful for probabilities and rates.

**Weibull**
Flexible lifetime distribution. Can mimic Normal, Exponential, or other shapes.

**Geometric**
Counts trials until the first success. Defined by probability p.

**Hypergeometric**
Like Binomial but without replacement. Accounts for finite population effects.`,
    },
  ],
};
