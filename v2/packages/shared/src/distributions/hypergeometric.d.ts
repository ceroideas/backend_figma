/**
 * Hypergeometric distribution sampling.
 * Shuffle population array and count successes in first N draws.
 */
export declare function hypergeometricSample(populationSize: number, successCount: number, draws: number): number;
export declare function hypergeometricHistogram(populationSize: number, successCount: number, draws: number): {
    x: number[];
    y: number[];
};
//# sourceMappingURL=hypergeometric.d.ts.map