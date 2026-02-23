/**
 * Weibull distribution sampling.
 * Port of ShapesController::weibullOperation().
 * Formula: λ * (-ln(1-U))^(1/k)
 */
export function weibullSample(k, lambda) {
    const u = Math.random();
    return lambda * Math.pow(-Math.log(1 - u), 1 / k);
}
export function weibullHistogram(k, lambda, bins = 50) {
    const x = [];
    const y = [];
    const maxX = lambda * 3;
    const step = maxX / bins;
    for (let i = 1; i <= bins; i++) {
        const xVal = i * step;
        const yVal = (k / lambda) *
            Math.pow(xVal / lambda, k - 1) *
            Math.exp(-Math.pow(xVal / lambda, k));
        x.push(xVal);
        y.push(yVal);
    }
    return { x, y };
}
//# sourceMappingURL=weibull.js.map