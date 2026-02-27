/**
 * Weibull distribution sampling.
 * Formula: λ * (-ln(1-U))^(1/k)
 */
export function weibullSample(k: number, lambda: number, rng: () => number = Math.random): number {
  const u = rng();
  return lambda * Math.pow(-Math.log(1 - u), 1 / k);
}

export function weibullHistogram(
  k: number,
  lambda: number,
  bins: number = 50
): { x: number[]; y: number[] } {
  const x: number[] = [];
  const y: number[] = [];
  const maxX = lambda * 3;
  const step = maxX / bins;

  for (let i = 1; i <= bins; i++) {
    const xVal = i * step;
    const yVal =
      (k / lambda) *
      Math.pow(xVal / lambda, k - 1) *
      Math.exp(-Math.pow(xVal / lambda, k));
    x.push(xVal);
    y.push(yVal);
  }

  return { x, y };
}
