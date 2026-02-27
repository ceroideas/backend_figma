/**
 * Normal (Gaussian) distribution sampling.
 * Uses Box-Muller transform: μ + σ * sqrt(-2*ln(U1)) * cos(2π*U2)
 */
export function normalSample(mean: number, stDev: number, rng: () => number = Math.random): number {
  const u1 = rng();
  const u2 = rng();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + stDev * z;
}

/**
 * Generate normal distribution histogram data for visualization.
 */
export function normalHistogram(
  mean: number,
  stDev: number,
  bins: number = 100
): { x: number[]; y: number[] } {
  const x: number[] = [];
  const y: number[] = [];
  const range = 4 * stDev;
  const binWidth = (2 * range) / bins;

  for (let i = 0; i < bins; i++) {
    const xVal = mean - range + (i + 0.5) * binWidth;
    const yVal =
      (1 / (stDev * Math.sqrt(2 * Math.PI))) *
      Math.exp(-0.5 * Math.pow((xVal - mean) / stDev, 2));
    x.push(xVal);
    y.push(yVal);
  }

  return { x, y };
}
