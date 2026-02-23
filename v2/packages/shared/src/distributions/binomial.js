/**
 * Binomial distribution sampling.
 * Port of ShapesController::binomialOperation().
 * Count successes in n Bernoulli trials.
 */
export function binomialSample(trials, probability) {
    let successes = 0;
    for (let i = 0; i < trials; i++) {
        if (Math.random() < probability)
            successes++;
    }
    return successes;
}
export function binomialHistogram(trials, probability) {
    const x = [];
    const y = [];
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
//# sourceMappingURL=binomial.js.map