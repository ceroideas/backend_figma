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
 *
 * Accepts both English and Spanish names (e.g. "Uniforme", "Exponencial").
 * Legacy typos are supported: "Binominal" (for Binomial), "lamda" (for lambda in Poisson).
 */
export function sampleFromDistribution(config: DistributionShape): number {
  const name = config.name.toLowerCase();
  const numVal = (v: unknown) => Number(v) || 0;

  switch (name) {
    case "uniforme":
    case "uniform":
      return uniformSample(numVal(config.min), numVal(config.max));

    case "normal":
    case "gaussian":
      return normalSample(numVal(config.mean), numVal(config.stDev) || 1);

    case "exponencial":
    case "exponential":
      return exponentialSample(numVal(config.rate) || 1);

    case "triangular":
      return triangularSample(
        numVal(config.min),
        numVal(config.mode),
        numVal(config.max)
      );

    // Legacy typo: "lamda" instead of "lambda"
    case "poisson":
      return poissonSample(
        numVal(config.lambda) || numVal((config as Record<string, unknown>).lamda) || 1
      );

    // Legacy typo: "Binominal" instead of "Binomial"
    case "binominal":
    case "binomial":
      return binomialSample(
        numVal(config.trials) || 10,
        numVal(config.probability) || 0.5
      );

    case "lognormal":
    case "log-normal":
      return lognormalSample(numVal(config.mean), numVal(config.stDev) || 1);

    case "geometric":
    case "geometrical":
      return geometricSample(numVal(config.probability) || 0.5);

    case "weibull":
      return weibullSample(
        numVal(config.form) || 1,
        numVal(config.scale) || 1
      );

    case "beta":
      return betaSample(numVal(config.alpha) || 1, numVal(config.beta) || 1);

    case "hypergeometric":
      return hypergeometricSample(
        numVal(config.population) || 50,
        numVal(config.success) || 10,
        numVal(config.trials) || 5
      );

    default:
      return numVal(config.mean) || numVal(config.min) || 0;
  }
}
