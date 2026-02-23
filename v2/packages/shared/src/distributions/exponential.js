/**
 * Exponential distribution sampling.
 * Port of ShapesController::exponentialOperation().
 * Inverse transform: -rate * ln(1 - U)
 */
export function exponentialSample(rate) {
    return -rate * Math.log(1 - Math.random());
}
export function exponentialHistogram(rate, bins = 50) {
    const x = [];
    const y = [];
    const maxX = rate * 5;
    const binWidth = maxX / bins;
    for (let i = 0; i < bins; i++) {
        const xVal = (i + 0.5) * binWidth;
        const yVal = (1 / rate) * Math.exp(-xVal / rate);
        x.push(xVal);
        y.push(yVal);
    }
    return { x, y };
}
//# sourceMappingURL=exponential.js.map