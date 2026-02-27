/**
 * Binomial distribution sampling.
 * Count successes in n Bernoulli trials.
 */
export function binomialSample(trials: number, probability: number, rng: () => number = Math.random): number {
  let successes = 0;
  for (let i = 0; i < trials; i++) {
    if (rng() < probability) successes++;
  }
  return successes;
}

export function binomialHistogram(
  trials: number,
  probability: number
): { x: number[]; y: number[] } {
  const x: number[] = [];
  const y: number[] = [];

  for (let k = 0; k <= trials; k++) {
    x.push(k);
    // PMF: C(n,k) * p^k * (1-p)^(n-k)
    let logProb = 0;
    for (let i = 0; i < k; i++) {
      logProb += Math.log(trials - i) - Math.log(i + 1);
    }
    logProb += k * Math.log(probability) + (trials - k) * Math.log(1 - probability);
    y.push(Math.exp(logProb));
  }

  return { x, y };
}
