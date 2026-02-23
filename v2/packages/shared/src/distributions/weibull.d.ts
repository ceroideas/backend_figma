/**
 * Weibull distribution sampling.
 * Formula: λ * (-ln(1-U))^(1/k)
 */
export declare function weibullSample(k: number, lambda: number): number;
export declare function weibullHistogram(k: number, lambda: number, bins?: number): {
    x: number[];
    y: number[];
};
//# sourceMappingURL=weibull.d.ts.map