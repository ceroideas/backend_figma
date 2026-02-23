/**
 * Hypergeometric distribution sampling.
 * Port of ShapesController::hypergeometricOperation().
 * Shuffle population array and count successes in first N draws.
 */
export function hypergeometricSample(populationSize, successCount, draws) {
    // Build population array: successCount items marked as 1, rest as 0
    const population = [];
    for (let i = 0; i < populationSize; i++) {
        population.push(i < successCount ? 1 : 0);
    }
    // Fisher-Yates shuffle
    for (let i = population.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [population[i], population[j]] = [population[j], population[i]];
    }
    // Count successes in first `draws` items
    let count = 0;
    for (let i = 0; i < Math.min(draws, population.length); i++) {
        count += population[i];
    }
    return count;
}
export function hypergeometricHistogram(populationSize, successCount, draws) {
    const x = [];
    const y = [];
    const maxK = Math.min(draws, successCount);
    for (let k = 0; k <= maxK; k++) {
        x.push(k);
        // PMF: C(K,k) * C(N-K, n-k) / C(N, n)
        const logProb = logComb(successCount, k) +
            logComb(populationSize - successCount, draws - k) -
            logComb(populationSize, draws);
        y.push(Math.exp(logProb));
    }
    return { x, y };
}
function logComb(n, k) {
    if (k < 0 || k > n)
        return -Infinity;
    if (k === 0 || k === n)
        return 0;
    let result = 0;
    for (let i = 0; i < k; i++) {
        result += Math.log(n - i) - Math.log(i + 1);
    }
    return result;
}
//# sourceMappingURL=hypergeometric.js.map