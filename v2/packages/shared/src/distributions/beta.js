/**
 * Beta distribution sampling.
 * Port of ShapesController::betaOperation().
 * Simple approximation: U1^alpha * (1-U2)^beta
 */
export function betaSample(alpha, beta) {
    // Jöhnk's algorithm for better accuracy
    const u1 = Math.random();
    const u2 = Math.random();
    const x = Math.pow(u1, 1 / alpha);
    const y = Math.pow(u2, 1 / beta);
    if (x + y <= 1) {
        return x / (x + y);
    }
    // Fallback: retry
    return betaSample(alpha, beta);
}
export function betaHistogram(alpha, beta, bins = 50) {
    const x = [];
    const y = [];
    const step = 1 / bins;
    // Beta function approximation
    const B = gamma(alpha) * gamma(beta) / gamma(alpha + beta);
    for (let i = 0; i < bins; i++) {
        const xVal = (i + 0.5) * step;
        const yVal = (Math.pow(xVal, alpha - 1) * Math.pow(1 - xVal, beta - 1)) / B;
        x.push(xVal);
        y.push(isFinite(yVal) ? yVal : 0);
    }
    return { x, y };
}
function gamma(n) {
    // Stirling approximation for gamma function
    if (n === 1)
        return 1;
    if (n === 0.5)
        return Math.sqrt(Math.PI);
    if (Number.isInteger(n) && n > 0) {
        let result = 1;
        for (let i = 2; i < n; i++)
            result *= i;
        return result;
    }
    // Lanczos approximation
    const g = 7;
    const c = [
        0.99999999999980993, 676.5203681218851, -1259.1392167224028,
        771.32342877765313, -176.61502916214059, 12.507343278686905,
        -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
    ];
    const x = n - 1;
    let sum = c[0];
    for (let i = 1; i < g + 2; i++) {
        sum += c[i] / (x + i);
    }
    const t = x + g + 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * sum;
}
//# sourceMappingURL=beta.js.map