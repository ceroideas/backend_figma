/**
 * Normal (Gaussian) distribution sampling.
 * Uses Box-Muller transform: μ + σ * sqrt(-2*ln(U1)) * cos(2π*U2)
 */
export declare function normalSample(mean: number, stDev: number): number;
/**
 * Generate normal distribution histogram data for visualization.
 */
export declare function normalHistogram(mean: number, stDev: number, bins?: number): {
    x: number[];
    y: number[];
};
//# sourceMappingURL=normal.d.ts.map