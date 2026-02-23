/**
 * Geometric distribution sampling.
 * Port of ShapesController::geometricalOperation().
 * Count trials until first success.
 */
export function geometricSample(probability) {
    let count = 0;
    while (Math.random() >= probability) {
        count++;
    }
    return count + 1;
}
export function geometricHistogram(probability, maxK = 20) {
    const x = [];
    const y = [];
    for (let k = 1; k <= maxK; k++) {
        x.push(k);
        y.push(probability * Math.pow(1 - probability, k - 1));
    }
    return { x, y };
}
//# sourceMappingURL=geometric.js.map