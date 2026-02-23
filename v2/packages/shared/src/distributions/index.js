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
import { uniformSample } from "./uniform";
import { normalSample } from "./normal";
import { exponentialSample } from "./exponential";
import { triangularSample } from "./triangular";
import { poissonSample } from "./poisson";
import { binomialSample } from "./binomial";
import { lognormalSample } from "./lognormal";
import { geometricSample } from "./geometric";
import { weibullSample } from "./weibull";
import { betaSample } from "./beta";
import { hypergeometricSample } from "./hypergeometric";
/**
 * Sample from a distribution based on its configuration.
 * Port of ShapesController distribution dispatch.
 *
 * v1 distribution names (Spanish):
 * Uniforme, Normal, Exponencial, Triangular, Binominal (sic),
 * Lognormal, Geometric, Weibull, Beta, Hypergeometric, Poisson
 *
 * v1 Poisson uses 'lamda' (typo) as the parameter name
 */
export function sampleFromDistribution(config) {
    const name = config.name.toLowerCase();
    const numVal = (v) => Number(v) || 0;
    switch (name) {
        // v1: 'Uniforme' or 'Uniform'
        case "uniforme":
        case "uniform":
            return uniformSample(numVal(config.min), numVal(config.max));
        // v1: 'Normal'
        case "normal":
        case "gaussian":
            return normalSample(numVal(config.mean), numVal(config.stDev) || 1);
        // v1: 'Exponencial' or 'Exponential'
        case "exponencial":
        case "exponential":
            return exponentialSample(numVal(config.rate) || 1);
        // v1: 'Triangular'
        case "triangular":
            return triangularSample(numVal(config.min), numVal(config.mode), numVal(config.max));
        // v1: 'Poisson' with param 'lamda' (typo for lambda)
        case "poisson":
            return poissonSample(numVal(config.lambda) || numVal(config.lamda) || 1);
        // v1: 'Binominal' (typo for Binomial)
        case "binominal":
        case "binomial":
            return binomialSample(numVal(config.trials) || 10, numVal(config.probability) || 0.5);
        // v1: 'Lognormal'
        case "lognormal":
        case "log-normal":
            return lognormalSample(numVal(config.mean), numVal(config.stDev) || 1);
        // v1: 'Geometric'
        case "geometric":
        case "geometrical":
            return geometricSample(numVal(config.probability) || 0.5);
        // v1: 'Weibull'
        case "weibull":
            return weibullSample(numVal(config.form) || 1, numVal(config.scale) || 1);
        // v1: 'Beta'
        case "beta":
            return betaSample(numVal(config.alpha) || 1, numVal(config.beta) || 1);
        // v1: 'Hypergeometric'
        case "hypergeometric":
            return hypergeometricSample(numVal(config.population) || 50, numVal(config.success) || 10, numVal(config.trials) || 5);
        default:
            return numVal(config.mean) || numVal(config.min) || 0;
    }
}
//# sourceMappingURL=index.js.map