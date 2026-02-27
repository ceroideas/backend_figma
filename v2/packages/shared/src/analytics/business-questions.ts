/**
 * Business question analytics.
 *
 * Transforms raw Monte Carlo samples into executive-friendly
 * probability statements and scenario answers.
 */

export interface BusinessQuestion {
  id: string;
  question: string;
  value: number;
  unit: "probability" | "currency" | "percentage";
  severity: "low" | "medium" | "high";
  explanation: string;
}

export interface BusinessQuestionOptions {
  /** Plan/budget target value. If provided, generates "miss plan" question. */
  planTarget?: number;
  /** Break-even point. If provided, generates "probability of loss" question. */
  breakEvenPoint?: number;
}

/**
 * Compute business-oriented questions from simulation samples.
 *
 * Always produces:
 * - "Probability of negative outcome" (P(x < 0) or P(x < breakEvenPoint))
 * - "Expected best 5% outcome"
 * - "Expected worst 5% outcome"
 *
 * Conditionally produces:
 * - "Probability of missing plan" (if planTarget provided)
 */
export function computeBusinessQuestions(
  samples: number[],
  options: BusinessQuestionOptions = {}
): BusinessQuestion[] {
  if (samples.length === 0) return [];

  const sorted = [...samples].sort((a, b) => a - b);
  const n = sorted.length;
  const questions: BusinessQuestion[] = [];

  // 1. Probability of loss (or below breakeven)
  const threshold = options.breakEvenPoint ?? 0;
  const belowCount = sorted.filter((s) => s < threshold).length;
  const pLoss = belowCount / n;
  questions.push({
    id: "p-loss",
    question: threshold === 0
      ? "What is the probability of a negative outcome?"
      : `What is the probability of falling below ${fmtCurrency(threshold)}?`,
    value: pLoss,
    unit: "probability",
    severity: pLoss > 0.25 ? "high" : pLoss > 0.1 ? "medium" : "low",
    explanation: `${(pLoss * 100).toFixed(1)}% of simulated scenarios result in a value below ${fmtCurrency(threshold)}.`,
  });

  // 2. Probability of missing plan target
  if (options.planTarget !== undefined) {
    const missCount = sorted.filter((s) => s < options.planTarget!).length;
    const pMiss = missCount / n;
    questions.push({
      id: "p-miss-plan",
      question: `What is the probability of missing the plan target (${fmtCurrency(options.planTarget)})?`,
      value: pMiss,
      unit: "probability",
      severity: pMiss > 0.4 ? "high" : pMiss > 0.2 ? "medium" : "low",
      explanation: `${(pMiss * 100).toFixed(1)}% of scenarios fall below the plan target of ${fmtCurrency(options.planTarget)}.`,
    });
  }

  // 3. Expected worst 5% (CVaR-like)
  const worst5Idx = Math.ceil(n * 0.05);
  const worst5 = sorted.slice(0, worst5Idx);
  const worstExpected = worst5.length > 0
    ? worst5.reduce((a, b) => a + b, 0) / worst5.length
    : sorted[0];
  questions.push({
    id: "worst-5pct",
    question: "What is the expected value in the worst 5% of scenarios?",
    value: worstExpected,
    unit: "currency",
    severity: worstExpected < 0 ? "high" : "medium",
    explanation: `In the worst 5% of scenarios, the expected outcome is ${fmtCurrency(worstExpected)}.`,
  });

  // 4. Expected best 5%
  const best5Idx = Math.floor(n * 0.95);
  const best5 = sorted.slice(best5Idx);
  const bestExpected = best5.length > 0
    ? best5.reduce((a, b) => a + b, 0) / best5.length
    : sorted[n - 1];
  questions.push({
    id: "best-5pct",
    question: "What is the expected value in the best 5% of scenarios?",
    value: bestExpected,
    unit: "currency",
    severity: "low",
    explanation: `In the best 5% of scenarios, the expected outcome is ${fmtCurrency(bestExpected)}.`,
  });

  return questions;
}

function fmtCurrency(v: number): string {
  return v.toLocaleString("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}
