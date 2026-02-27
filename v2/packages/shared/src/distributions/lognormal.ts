/**
 * Log-normal distribution sampling.
 * Uses Box-Muller on log scale.
 */
export function lognormalSample(mean: number, stDev: number, rng: () => number = Math.random): number {
  const mu = Math.log(mean);
  const sigma = stDev / mean;

  const u1 = rng();
  const u2 = rng();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);

  return Math.exp(mu + sigma * z);
}

export function lognormalHistogram(
  mean: number,
  stDev: number,
  bins: number = 100
): { x: number[]; y: number[] } {
  const x: number[] = [];
  const y: number[] = [];
  const mu = Math.log(mean);
  const sigma = stDev / mean;
  const maxX = mean * 3;
  const step = maxX / bins;

  for (let i = 1; i <= bins; i++) {
    const xVal = i * step;
    const yVal =
      (1 / (xVal * sigma * Math.sqrt(2 * Math.PI))) *
      Math.exp(-Math.pow(Math.log(xVal) - mu, 2) / (2 * sigma * sigma));
    x.push(xVal);
    y.push(yVal);
  }

  return { x, y };
}
