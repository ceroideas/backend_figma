/**
 * Uniform distribution sampling.
 * Port of ShapesController::uniformOperation().
 * Generates value in range [min, max].
 */
export function uniformSample(min, max) {
    return min + Math.random() * (max - min);
}
/**
 * Generate uniform distribution histogram data for visualization.
 */
export function uniformHistogram(min, max, bins = 50) {
    const binWidth = (max - min) / bins;
    const x = [];
    const y = [];
    const height = 1 / (max - min);
    for (let i = 0; i < bins; i++) {
        x.push(min + (i + 0.5) * binWidth);
        y.push(height);
    }
    return { x, y };
}
//# sourceMappingURL=uniform.js.map