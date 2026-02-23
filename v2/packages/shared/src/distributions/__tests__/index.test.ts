import { describe, it, expect } from "vitest";
import {
  uniformSample,
  normalSample,
  exponentialSample,
  triangularSample,
  poissonSample,
  binomialSample,
  lognormalSample,
  geometricSample,
  weibullSample,
  betaSample,
  hypergeometricSample,
} from "../index";
import { sampleFromDistribution } from "../index";

const SAMPLE_SIZE = 10_000;

function sampleN(fn: () => number, n = SAMPLE_SIZE): number[] {
  return Array.from({ length: n }, fn);
}

function mean(samples: number[]): number {
  return samples.reduce((a, b) => a + b, 0) / samples.length;
}

describe("Uniform distribution", () => {
  it("returns values within [min, max]", () => {
    const samples = sampleN(() => uniformSample(10, 20));
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(10);
      expect(s).toBeLessThanOrEqual(20);
    }
  });

  it("has mean near midpoint", () => {
    const samples = sampleN(() => uniformSample(0, 100));
    const m = mean(samples);
    expect(m).toBeGreaterThan(45);
    expect(m).toBeLessThan(55);
  });
});

describe("Normal distribution", () => {
  it("has mean near specified mean", () => {
    const samples = sampleN(() => normalSample(50, 10));
    const m = mean(samples);
    expect(m).toBeGreaterThan(48);
    expect(m).toBeLessThan(52);
  });

  it("has standard deviation near specified stDev", () => {
    const targetMean = 100;
    const targetStDev = 15;
    const samples = sampleN(() => normalSample(targetMean, targetStDev));
    const m = mean(samples);
    const variance = samples.reduce((acc, s) => acc + (s - m) ** 2, 0) / samples.length;
    const stDev = Math.sqrt(variance);
    expect(stDev).toBeGreaterThan(targetStDev - 2);
    expect(stDev).toBeLessThan(targetStDev + 2);
  });
});

describe("Exponential distribution", () => {
  it("returns non-negative values", () => {
    const samples = sampleN(() => exponentialSample(1));
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(0);
    }
  });

  it("has mean near rate parameter (rate is the mean)", () => {
    // Implementation: -rate * ln(1-U), so rate IS the mean
    const rate = 2;
    const samples = sampleN(() => exponentialSample(rate));
    const m = mean(samples);
    expect(m).toBeGreaterThan(1.7);
    expect(m).toBeLessThan(2.3);
  });
});

describe("Triangular distribution", () => {
  it("returns values within [min, max]", () => {
    const samples = sampleN(() => triangularSample(0, 5, 10));
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(10);
    }
  });

  it("has mean near (min+mode+max)/3", () => {
    const min = 0, mode = 5, max = 10;
    const samples = sampleN(() => triangularSample(min, mode, max));
    const m = mean(samples);
    const expectedMean = (min + mode + max) / 3;
    expect(m).toBeGreaterThan(expectedMean - 0.5);
    expect(m).toBeLessThan(expectedMean + 0.5);
  });
});

describe("Poisson distribution", () => {
  it("returns non-negative integers", () => {
    const samples = sampleN(() => poissonSample(5));
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(s)).toBe(true);
    }
  });

  it("has mean near lambda", () => {
    const lambda = 10;
    const samples = sampleN(() => poissonSample(lambda));
    const m = mean(samples);
    expect(m).toBeGreaterThan(9);
    expect(m).toBeLessThan(11);
  });
});

describe("Binomial distribution", () => {
  it("returns values in [0, trials]", () => {
    const trials = 20;
    const samples = sampleN(() => binomialSample(trials, 0.5));
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(trials);
      expect(Number.isInteger(s)).toBe(true);
    }
  });
});

describe("Lognormal distribution", () => {
  it("returns positive values with valid parameters", () => {
    // mean must be > 0 for lognormal (log(0) = -Infinity)
    const samples = sampleN(() => lognormalSample(10, 5));
    for (const s of samples) {
      expect(s).toBeGreaterThan(0);
    }
  });
});

describe("Geometric distribution", () => {
  it("returns positive integers", () => {
    const samples = sampleN(() => geometricSample(0.3));
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(1);
      expect(Number.isInteger(s)).toBe(true);
    }
  });
});

describe("Weibull distribution", () => {
  it("returns non-negative values", () => {
    const samples = sampleN(() => weibullSample(2, 1));
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("Beta distribution", () => {
  it("returns values in [0, 1]", () => {
    const samples = sampleN(() => betaSample(2, 5));
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(1);
    }
  });

  it("has mean near alpha/(alpha+beta)", () => {
    const alpha = 2, beta = 5;
    const samples = sampleN(() => betaSample(alpha, beta));
    const m = mean(samples);
    const expected = alpha / (alpha + beta);
    expect(m).toBeGreaterThan(expected - 0.05);
    expect(m).toBeLessThan(expected + 0.05);
  });
});

describe("Hypergeometric distribution", () => {
  it("returns values in [0, min(trials, success)]", () => {
    const population = 50, success = 10, trials = 5;
    const samples = sampleN(() => hypergeometricSample(population, success, trials));
    for (const s of samples) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(Math.min(trials, success));
      expect(Number.isInteger(s)).toBe(true);
    }
  });
});

describe("sampleFromDistribution dispatcher", () => {
  it("dispatches Uniform (Spanish name)", () => {
    const val = sampleFromDistribution({ name: "Uniforme", min: 5, max: 10 });
    expect(val).toBeGreaterThanOrEqual(5);
    expect(val).toBeLessThanOrEqual(10);
  });

  it("dispatches Normal", () => {
    const val = sampleFromDistribution({ name: "Normal", mean: 50, stDev: 1 });
    expect(typeof val).toBe("number");
  });

  it("dispatches Poisson with lamda typo", () => {
    const val = sampleFromDistribution({ name: "Poisson", lamda: 5 } as any);
    expect(val).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(val)).toBe(true);
  });

  it("dispatches Binominal (legacy typo)", () => {
    const val = sampleFromDistribution({ name: "Binominal", trials: 10, probability: 0.5 });
    expect(val).toBeGreaterThanOrEqual(0);
    expect(val).toBeLessThanOrEqual(10);
  });

  it("handles unknown distribution with fallback", () => {
    const val = sampleFromDistribution({ name: "Unknown", mean: 42 });
    expect(val).toBe(42);
  });
});
