/**
 * Triangular distribution sampling.
 * Port of ShapesController::triangularOperation().
 * Inverse CDF method with mode branching.
 */
export function triangularSample(min, mode, max) {
    const u = Math.random();
    const f = (mode - min) / (max - min);
    if (u <= f) {
        return min + Math.sqrt(u * (max - min) * (mode - min));
    }
    else {
        return max - Math.sqrt((1 - u) * (max - min) * (max - mode));
    }
}
export function triangularHistogram(min, mode, max, bins = 50) {
    const x = [];
    const y = [];
    const binWidth = (max - min) / bins;
    for (let i = 0; i < bins; i++) {
        const xVal = min + (i + 0.5) * binWidth;
        let yVal;
        if (xVal < min || xVal > max) {
            yVal = 0;
        }
        else if (xVal <= mode) {
            yVal = (2 * (xVal - min)) / ((max - min) * (mode - min));
        }
        else {
            yVal = (2 * (max - xVal)) / ((max - min) * (max - mode));
        }
        x.push(xVal);
        y.push(yVal);
    }
    return { x, y };
}
//# sourceMappingURL=triangular.js.map