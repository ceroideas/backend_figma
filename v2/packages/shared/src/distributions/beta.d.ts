/**
 * Beta distribution sampling.
 * Simple approximation: U1^alpha * (1-U2)^beta
 */
export declare function betaSample(alpha: number, beta: number): number;
export declare function betaHistogram(alpha: number, beta: number, bins?: number): {
    x: number[];
    y: number[];
};
//# sourceMappingURL=beta.d.ts.map