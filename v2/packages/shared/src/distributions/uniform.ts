/**
 * Uniform distribution sampling.
 * Generates value in range [min, max].
 */
export function uniformSample(min: number, max: number, rng: () => number = Math.random): number {
  return min + rng() * (max - min);
}

/**
 * Generate uniform distribution histogram data for visualization.
 */
export function uniformHistogram(
  min: number,
  max: number,
  bins: number = 50
): { x: number[]; y: number[] } {
  const binWidth = (max - min) / bins;
  const x: number[] = [];
  const y: number[] = [];
  const height = 1 / (max - min);

  for (let i = 0; i < bins; i++) {
    x.push(min + (i + 0.5) * binWidth);
    y.push(height);
  }

  return { x, y };
}
