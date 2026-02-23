/**
 * Normal (Gaussian) distribution sampling.
 * Port of ShapesController::normalOperation().
 * Uses Box-Muller transform: μ + σ * sqrt(-2*ln(U1)) * cos(2π*U2)
 */
export function normalSample(mean, stDev) {
    const u1 = Math.random();
    const u2 = Math.random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mean + stDev * z;
}
/**
 * Generate normal distribution histogram data for visualization.
 */
export function normalHistogram(mean, stDev, bins = 100) {
    const x = [];
    const y = [];
    const range = 4 * stDev;
    const binWidth = (2 * range) / bins;
    for (let i = 0; i < bins; i++) {
        const xVal = mean - range + (i + 0.5) * binWidth;
        const yVal = (1 / (stDev * Math.sqrt(2 * Math.PI))) *
            Math.exp(-0.5 * Math.pow((xVal - mean) / stDev, 2));
        x.push(xVal);
        y.push(yVal);
    }
    return { x, y };
}
//# sourceMappingURL=normal.js.map