/**
 * Poisson distribution sampling.
 * Port of ShapesController::poissonOperation().
 * Knuth's algorithm.
 */
export function poissonSample(lambda) {
    const L = Math.exp(-lambda);
    let k = 0;
    let p = 1;
    do {
        k++;
        p *= Math.random();
    } while (p > L);
    return k - 1;
}
export function poissonHistogram(lambda, maxK = 20) {
    const x = [];
    const y = [];
    for (let k = 0; k <= maxK; k++) {
        x.push(k);
        // PMF: e^(-λ) * λ^k / k!
        let logProb = -lambda + k * Math.log(lambda);
        for (let i = 2; i <= k; i++)
            logProb -= Math.log(i);
        y.push(Math.exp(logProb));
    }
    return { x, y };
}
//# sourceMappingURL=poisson.js.map