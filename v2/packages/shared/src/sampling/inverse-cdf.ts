/**
 * Inverse CDF (quantile function) factory for all 11 distributions.
 *
 * Each returns a closure mapping u in (0,1) to the domain value.
 * Parameter extraction matches sampleFromDistribution() in distributions/index.ts.
 */

import type { DistributionShape } from "../formula/types";
import type { InverseCdfFn } from "./types";

const numVal = (v: unknown) => Number(v) || 0;

/** Factory: given a distribution config, return its inverse CDF. */
export function getInverseCdf(config: DistributionShape): InverseCdfFn {
  const name = config.name.toLowerCase();

  switch (name) {
    case "uniforme":
    case "uniform": {
      const a = numVal(config.min);
      const b = numVal(config.max);
      return (u) => a + u * (b - a);
    }

    case "normal":
    case "gaussian": {
      const mu = numVal(config.mean);
      const sigma = numVal(config.stDev) || 1;
      return (u) => mu + sigma * normalInverseCdf(u);
    }

    case "exponencial":
    case "exponential": {
      // Existing code uses config.rate as 1/lambda (rate parameter)
      const rate = numVal(config.rate) || 1;
      return (u) => -Math.log(1 - clamp(u)) / rate;
    }

    case "triangular": {
      const a = numVal(config.min);
      const m = numVal(config.mode);
      const b = numVal(config.max);
      const range = b - a;
      if (range <= 0) return () => a;
      const fc = (m - a) / range;
      return (u) => {
        if (u <= fc) {
          return a + Math.sqrt(u * range * (m - a));
        }
        return b - Math.sqrt((1 - u) * range * (b - m));
      };
    }

    case "weibull": {
      const k = numVal(config.form) || 1; // shape
      const lambda = numVal(config.scale) || 1; // scale
      return (u) => lambda * Math.pow(-Math.log(1 - clamp(u)), 1 / k);
    }

    case "lognormal":
    case "log-normal": {
      // Existing lognormalSample uses mean/stDev as the parameters of the
      // underlying normal distribution (log-space parameters)
      const mu = numVal(config.mean);
      const sigma = numVal(config.stDev) || 1;
      return (u) => Math.exp(mu + sigma * normalInverseCdf(u));
    }

    case "geometric":
    case "geometrical": {
      const p = numVal(config.probability) || 0.5;
      const logq = Math.log(1 - Math.min(p, 0.9999));
      return (u) => Math.ceil(Math.log(1 - clamp(u)) / logq);
    }

    case "poisson": {
      const lambda = numVal(config.lambda) || numVal(config.lamda) || 1;
      const table = buildPoissonCdfTable(lambda);
      return (u) => cdfTableLookup(table, u);
    }

    case "binominal":
    case "binomial": {
      const n = Math.round(numVal(config.trials) || 10);
      const p = numVal(config.probability) || 0.5;
      if (n > 1000) {
        // Normal approximation for large n
        const mu = n * p;
        const sigma = Math.sqrt(n * p * (1 - p));
        return (u) => Math.round(mu + sigma * normalInverseCdf(u));
      }
      const table = buildBinomialCdfTable(n, p);
      return (u) => cdfTableLookup(table, u);
    }

    case "beta": {
      const alpha = numVal(config.alpha) || 1;
      const beta = numVal(config.beta) || 1;
      return (u) => betaInverseCdf(u, alpha, beta);
    }

    case "hypergeometric": {
      const N = Math.round(numVal(config.population) || 50);
      const K = Math.round(numVal(config.success) || 10);
      const n = Math.round(numVal(config.trials) || 5);
      const table = buildHypergeometricCdfTable(N, K, n);
      return (u) => cdfTableLookup(table, u);
    }

    default:
      // Unknown distribution: constant at mean or min
      return () => numVal(config.mean) || numVal(config.min) || 0;
  }
}

// ── Normal inverse CDF (Beasley-Springer-Moro algorithm) ───────────────

// Rational approximation coefficients for central region
const A = [
  -3.969683028665376e1, 2.209460984245205e2,
  -2.759285104469687e2, 1.383577518672690e2,
  -3.066479806614716e1, 2.506628277459239e0,
];
const B = [
  -5.447609879822406e1, 1.615858368580409e2,
  -1.556989798598866e2, 6.680131188771972e1,
  -1.328068155288572e1,
];
const C = [
  -7.784894002430293e-3, -3.223964580411365e-1,
  -2.400758277161838e0, -2.549732539343734e0,
  4.374664141464968e0, 2.938163982698783e0,
];
const D = [
  7.784695709041462e-3, 3.224671290700398e-1,
  2.445134137142996e0, 3.754408661907416e0,
];

/**
 * Inverse standard normal CDF (probit function).
 * Beasley-Springer-Moro rational approximation.
 * Accuracy ~1e-9 across full range.
 */
export function normalInverseCdf(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p === 0.5) return 0;

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  let q: number, r: number;

  if (p < pLow) {
    // Lower tail
    q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) /
      ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1)
    );
  } else if (p <= pHigh) {
    // Central region
    q = p - 0.5;
    r = q * q;
    return (
      ((((((A[0] * r + A[1]) * r + A[2]) * r + A[3]) * r + A[4]) * r + A[5]) * q) /
      (((((B[0] * r + B[1]) * r + B[2]) * r + B[3]) * r + B[4]) * r + 1)
    );
  } else {
    // Upper tail
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(
      (((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) /
      ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1)
    );
  }
}

// ── Beta inverse CDF ───────────────────────────────────────────────────

/** Lanczos gamma approximation (matches distributions/beta.ts). */
function lnGamma(n: number): number {
  if (n <= 0) return 0;
  const g = 7;
  const coeffs = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  const x = n - 1;
  let sum = coeffs[0];
  for (let i = 1; i < g + 2; i++) {
    sum += coeffs[i] / (x + i);
  }
  const t = x + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(sum);
}

/**
 * Regularized incomplete beta function I_x(a,b) via Lentz continued fraction.
 */
export function regularizedIncompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  // Use symmetry relation when x > (a+1)/(a+b+2) for better convergence
  if (x > (a + 1) / (a + b + 2)) {
    return 1 - regularizedIncompleteBeta(1 - x, b, a);
  }

  const lnPrefactor =
    a * Math.log(x) + b * Math.log(1 - x) - Math.log(a) -
    (lnGamma(a) + lnGamma(b) - lnGamma(a + b));

  const prefactor = Math.exp(lnPrefactor);

  // Lentz continued fraction
  const maxIter = 200;
  const eps = 1e-14;
  const tiny = 1e-30;

  let f = tiny;
  let C_cf = tiny;
  let D_cf = 0;

  for (let m = 0; m <= maxIter; m++) {
    let am: number;
    if (m === 0) {
      am = 1;
    } else {
      const m2 = m * 2;
      if (m % 2 === 0) {
        // Even terms
        const k = m / 2;
        am = (k * (b - k) * x) / ((a + m2 - 2) * (a + m2 - 1));
      } else {
        // Odd terms
        const k = (m - 1) / 2 + 1;
        am = -((a + k - 1) * (a + b + k - 1) * x) / ((a + m2 - 2) * (a + m2 - 1));
      }
    }

    D_cf = 1 + am * D_cf;
    if (Math.abs(D_cf) < tiny) D_cf = tiny;
    D_cf = 1 / D_cf;

    C_cf = 1 + am / C_cf;
    if (Math.abs(C_cf) < tiny) C_cf = tiny;

    const delta = C_cf * D_cf;
    f *= delta;

    if (Math.abs(delta - 1) < eps) break;
  }

  return prefactor * f;
}

/**
 * Beta inverse CDF via Newton's method on regularizedIncompleteBeta.
 */
function betaInverseCdf(p: number, alpha: number, beta: number): number {
  if (p <= 0) return 0;
  if (p >= 1) return 1;

  // Initial guess using normal approximation (Abramowitz & Stegun 26.5.22)
  const a1 = alpha - 1 / 3;
  const b1 = beta - 1 / 3;
  const muA = alpha / (alpha + beta);

  let x = Math.max(0.001, Math.min(0.999, muA));

  // Newton iterations
  for (let iter = 0; iter < 50; iter++) {
    const Ix = regularizedIncompleteBeta(x, alpha, beta);
    const err = Ix - p;
    if (Math.abs(err) < 1e-12) break;

    // Beta PDF for derivative: x^(a-1) * (1-x)^(b-1) / B(a,b)
    const lnPdf =
      (alpha - 1) * Math.log(x) + (beta - 1) * Math.log(1 - x) -
      (lnGamma(alpha) + lnGamma(beta) - lnGamma(alpha + beta));
    const pdf = Math.exp(lnPdf);

    if (pdf < 1e-30) break;

    // Newton step with clamping
    const step = err / pdf;
    x = Math.max(1e-10, Math.min(1 - 1e-10, x - step));
  }

  return x;
}

// ── Discrete CDF table helpers ─────────────────────────────────────────

interface CdfEntry { value: number; cdf: number }

function cdfTableLookup(table: CdfEntry[], u: number): number {
  // Binary search for smallest value where cdf >= u
  let lo = 0;
  let hi = table.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (table[mid].cdf < u) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return table[lo].value;
}

function buildPoissonCdfTable(lambda: number): CdfEntry[] {
  const table: CdfEntry[] = [];
  const maxK = Math.ceil(lambda + 10 * Math.sqrt(lambda)) + 10;
  let cumProb = 0;
  let logProb = -lambda; // log(P(0)) = -lambda

  for (let k = 0; k <= maxK; k++) {
    if (k > 0) logProb += Math.log(lambda / k);
    const prob = Math.exp(logProb);
    cumProb += prob;
    table.push({ value: k, cdf: Math.min(cumProb, 1) });
    if (cumProb > 1 - 1e-12) break;
  }
  return table;
}

function buildBinomialCdfTable(n: number, p: number): CdfEntry[] {
  const table: CdfEntry[] = [];
  let cumProb = 0;
  // Start with log(P(0)) = n * log(1-p)
  let logProb = n * Math.log(1 - p);

  for (let k = 0; k <= n; k++) {
    if (k > 0) logProb += Math.log((n - k + 1) / k) + Math.log(p / (1 - p));
    const prob = Math.exp(logProb);
    cumProb += prob;
    table.push({ value: k, cdf: Math.min(cumProb, 1) });
    if (cumProb > 1 - 1e-12) break;
  }
  return table;
}

function buildHypergeometricCdfTable(N: number, K: number, n: number): CdfEntry[] {
  const table: CdfEntry[] = [];
  const lo = Math.max(0, n + K - N);
  const hi = Math.min(n, K);
  let cumProb = 0;

  for (let k = lo; k <= hi; k++) {
    const prob = Math.exp(
      lnChoose(K, k) + lnChoose(N - K, n - k) - lnChoose(N, n)
    );
    cumProb += prob;
    table.push({ value: k, cdf: Math.min(cumProb, 1) });
  }
  return table;
}

function lnChoose(n: number, k: number): number {
  if (k < 0 || k > n) return -Infinity;
  if (k === 0 || k === n) return 0;
  return lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1);
}

/** Clamp u away from exact 0 or 1 to avoid log(0). */
function clamp(u: number): number {
  return Math.max(1e-15, Math.min(1 - 1e-15, u));
}
