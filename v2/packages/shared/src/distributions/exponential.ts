/**
 * Exponential distribution sampling.
 * Inverse transform: -rate * ln(1 - U)
 */
export function exponentialSample(rate: number, rng: () => number = Math.random): number {
  return -rate * Math.log(1 - rng());
}

export function exponentialHistogram(
  rate: number,
  bins: number = 50
): { x: number[]; y: number[] } {
  const x: number[] = [];
  const y: number[] = [];
  const maxX = rate * 5;
  const binWidth = maxX / bins;

  for (let i = 0; i < bins; i++) {
    const xVal = (i + 0.5) * binWidth;
    const yVal = (1 / rate) * Math.exp(-xVal / rate);
    x.push(xVal);
    y.push(yVal);
  }

  return { x, y };
}
