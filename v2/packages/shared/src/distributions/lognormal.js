/**
 * Log-normal distribution sampling.
 * Port of ShapesController::lognormalOperation().
 * Uses Box-Muller on log scale.
 */
export function lognormalSample(mean, stDev) {
    const mu = Math.log(mean);
    const sigma = stDev / mean;
    const u1 = Math.random();
    const u2 = Math.random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return Math.exp(mu + sigma * z);
}
export function lognormalHistogram(mean, stDev, bins = 100) {
    const x = [];
    const y = [];
    const mu = Math.log(mean);
    const sigma = stDev / mean;
    const maxX = mean * 3;
    const step = maxX / bins;
    for (let i = 1; i <= bins; i++) {
        const xVal = i * step;
        const yVal = (1 / (xVal * sigma * Math.sqrt(2 * Math.PI))) *
            Math.exp(-Math.pow(Math.log(xVal) - mu, 2) / (2 * sigma * sigma));
        x.push(xVal);
        y.push(yVal);
    }
    return { x, y };
}
//# sourceMappingURL=lognormal.js.map