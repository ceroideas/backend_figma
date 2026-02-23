/**
 * Exponential distribution sampling.
 * Inverse transform: -rate * ln(1 - U)
 */
export declare function exponentialSample(rate: number): number;
export declare function exponentialHistogram(rate: number, bins?: number): {
    x: number[];
    y: number[];
};
//# sourceMappingURL=exponential.d.ts.map