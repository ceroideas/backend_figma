/**
 * Geometric distribution sampling.
 * Count trials until first success.
 */
export function geometricSample(probability: number, rng: () => number = Math.random): number {
  let count = 0;
  while (rng() >= probability) {
    count++;
  }
  return count + 1;
}

export function geometricHistogram(
  probability: number,
  maxK: number = 20
): { x: number[]; y: number[] } {
  const x: number[] = [];
  const y: number[] = [];

  for (let k = 1; k <= maxK; k++) {
    x.push(k);
    y.push(probability * Math.pow(1 - probability, k - 1));
  }

  return { x, y };
}
