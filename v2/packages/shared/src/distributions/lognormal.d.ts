/**
 * Log-normal distribution sampling.
 * Uses Box-Muller on log scale.
 */
export declare function lognormalSample(mean: number, stDev: number): number;
export declare function lognormalHistogram(mean: number, stDev: number, bins?: number): {
    x: number[];
    y: number[];
};
//# sourceMappingURL=lognormal.d.ts.map