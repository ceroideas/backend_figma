import { evaluate as mathjsEvaluate } from "mathjs";

/**
 * Evaluate a mathematical expression safely using mathjs.
 */
export function evaluateExpression(expression: string): number | null {
  if (!expression || expression.trim() === "") return null;

  try {
    let expr = expression;

    // 1. Convert implicit multiplication: "5(3+2)" → "5*(3+2)"
    expr = applyImplicitMultiplication(expr);

    // 2. Convert ")()" → ")*("
    expr = expr.replace(/\)\(/g, ")*(");

    // 3. Handle null values: "*null" → "*1", "/null" → "*1"
    expr = expr.replace(/[*/]null/g, "*1");
    expr = expr.replace(/null/g, "0");

    // 4. Convert exponent: "^" → use mathjs pow
    // mathjs supports ^ natively as power operator

    const result = mathjsEvaluate(expr);

    if (typeof result === "number" && !isNaN(result) && isFinite(result)) {
      return result;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Apply implicit multiplication patterns.
 * "5(3+2)" → "5*(3+2)"
 * Runs multiple passes to catch nested cases.
 */
function applyImplicitMultiplication(expr: string): string {
  const pattern = /(\d)\(/g;
  let result = expr;
  for (let i = 0; i < 10; i++) {
    const next = result.replace(pattern, "$1*(");
    if (next === result) break;
    result = next;
  }
  return result;
}

/**
 * Evaluate multiple expressions at once.
 */
export function evaluateBatch(
  expressions: string[]
): (number | null)[] {
  return expressions.map(evaluateExpression);
}
