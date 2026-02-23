import type { DistributionShape } from "../formula/types";
export { uniformSample } from "./uniform";
export { normalSample } from "./normal";
export { exponentialSample } from "./exponential";
export { triangularSample } from "./triangular";
export { poissonSample } from "./poisson";
export { binomialSample } from "./binomial";
export { lognormalSample } from "./lognormal";
export { geometricSample } from "./geometric";
export { weibullSample } from "./weibull";
export { betaSample } from "./beta";
export { hypergeometricSample } from "./hypergeometric";
/**
 * Sample from a distribution based on its configuration.
 *
 * Uniforme, Normal, Exponencial, Triangular, Binominal (sic),
 * Lognormal, Geometric, Weibull, Beta, Hypergeometric, Poisson
 *
 */
export declare function sampleFromDistribution(config: DistributionShape): number;
//# sourceMappingURL=index.d.ts.map