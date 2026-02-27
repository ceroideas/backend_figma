/**
 * Poisson distribution sampling.
 * Knuth's algorithm.
 */
export function poissonSample(lambda: number, rng: () => number = Math.random): number {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;

  do {
    k++;
    p *= rng();
  } while (p > L);

  return k - 1;
}

export function poissonHistogram(
  lambda: number,
  maxK: number = 20
): { x: number[]; y: number[] } {
  const x: number[] = [];
  const y: number[] = [];

  for (let k = 0; k <= maxK; k++) {
    x.push(k);
    // PMF: e^(-λ) * λ^k / k!
    let logProb = -lambda + k * Math.log(lambda);
    for (let i = 2; i <= k; i++) logProb -= Math.log(i);
    y.push(Math.exp(logProb));
  }

  return { x, y };
}
