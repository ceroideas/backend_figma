/**
 * Pure linear algebra utilities for K x K matrices (K typically 2-20).
 */

const EPSILON = 1e-10;

/** Cholesky-Banachiewicz decomposition: A = L * L^T. Returns lower triangular L. */
export function cholesky(A: number[][]): number[][] {
  const n = A.length;
  const L: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = 0;
      for (let k = 0; k < j; k++) {
        sum += L[i][k] * L[j][k];
      }
      if (i === j) {
        const diag = A[i][i] - sum;
        if (diag < 0) {
          throw new Error(`Matrix is not positive definite (diagonal ${i}: ${diag})`);
        }
        L[i][j] = Math.sqrt(Math.max(diag, 0));
      } else {
        L[i][j] = L[j][j] > EPSILON ? (A[i][j] - sum) / L[j][j] : 0;
      }
    }
  }
  return L;
}

/** Solve L * x = b (lower triangular forward substitution). */
export function forwardSolve(L: number[][], b: number[]): number[] {
  const n = L.length;
  const x = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let j = 0; j < i; j++) {
      sum += L[i][j] * x[j];
    }
    x[i] = L[i][i] > EPSILON ? (b[i] - sum) / L[i][i] : 0;
  }
  return x;
}

/** Solve L^T * x = b (upper triangular backward substitution). */
export function backwardSolve(L: number[][], b: number[]): number[] {
  const n = L.length;
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = 0;
    for (let j = i + 1; j < n; j++) {
      sum += L[j][i] * x[j]; // L^T[i][j] = L[j][i]
    }
    x[i] = L[i][i] > EPSILON ? (b[i] - sum) / L[i][i] : 0;
  }
  return x;
}

/** Transpose a matrix. */
export function transpose(A: number[][]): number[][] {
  const rows = A.length;
  const cols = A[0].length;
  const T: number[][] = Array.from({ length: cols }, () => new Array(rows));
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      T[j][i] = A[i][j];
    }
  }
  return T;
}

/** Matrix multiplication A * B. */
export function matMul(A: number[][], B: number[][]): number[][] {
  const m = A.length;
  const n = B[0].length;
  const p = B.length;
  const C: number[][] = Array.from({ length: m }, () => new Array(n).fill(0));
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let k = 0; k < p; k++) {
        sum += A[i][k] * B[k][j];
      }
      C[i][j] = sum;
    }
  }
  return C;
}

/** Identity matrix of size n. */
export function eye(n: number): number[][] {
  const I: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) I[i][i] = 1;
  return I;
}

/**
 * Nearest positive-definite matrix via eigenvalue clamping.
 * Uses Jacobi eigenvalue iteration for small matrices.
 */
export function nearestPositiveDefinite(A: number[][]): number[][] {
  const n = A.length;

  // Symmetrize first
  const S: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (A[i][j] + A[j][i]) / 2)
  );

  // For 1x1, just clamp
  if (n === 1) {
    return [[Math.max(S[0][0], EPSILON)]];
  }

  // Jacobi eigenvalue decomposition
  const { eigenvalues, eigenvectors } = jacobiEigen(S);

  // Clamp eigenvalues to small positive value
  const minEig = EPSILON;
  const clampedEigenvalues = eigenvalues.map((v) => Math.max(v, minEig));

  // Reconstruct: V * diag(eigenvalues) * V^T
  const VT = transpose(eigenvectors);
  const result: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) {
        sum += eigenvectors[i][k] * clampedEigenvalues[k] * VT[k][j];
      }
      result[i][j] = sum;
    }
  }

  // Force diagonal to 1 for correlation matrices
  for (let i = 0; i < n; i++) {
    const d = Math.sqrt(result[i][i]);
    if (d > EPSILON) {
      for (let j = 0; j < n; j++) {
        result[i][j] /= d;
        result[j][i] /= d;
      }
    }
  }

  // Re-symmetrize
  for (let i = 0; i < n; i++) {
    result[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      const avg = (result[i][j] + result[j][i]) / 2;
      result[i][j] = avg;
      result[j][i] = avg;
    }
  }

  return result;
}

/**
 * Jacobi eigenvalue iteration for symmetric matrices.
 * Returns eigenvalues and eigenvector matrix (columns are eigenvectors).
 */
function jacobiEigen(A: number[][]): { eigenvalues: number[]; eigenvectors: number[][] } {
  const n = A.length;
  const maxIter = 100 * n * n;
  const tol = 1e-12;

  // Work on a copy
  const D: number[][] = A.map((row) => [...row]);
  const V = eye(n);

  for (let iter = 0; iter < maxIter; iter++) {
    // Find largest off-diagonal
    let maxVal = 0;
    let p = 0;
    let q = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const absVal = Math.abs(D[i][j]);
        if (absVal > maxVal) {
          maxVal = absVal;
          p = i;
          q = j;
        }
      }
    }

    if (maxVal < tol) break;

    // Compute rotation
    const theta =
      Math.abs(D[p][p] - D[q][q]) < tol
        ? Math.PI / 4
        : 0.5 * Math.atan2(2 * D[p][q], D[p][p] - D[q][q]);

    const c = Math.cos(theta);
    const s = Math.sin(theta);

    // Apply Givens rotation
    for (let i = 0; i < n; i++) {
      const dip = D[i][p];
      const diq = D[i][q];
      D[i][p] = c * dip + s * diq;
      D[i][q] = -s * dip + c * diq;
    }
    for (let j = 0; j < n; j++) {
      const dpj = D[p][j];
      const dqj = D[q][j];
      D[p][j] = c * dpj + s * dqj;
      D[q][j] = -s * dpj + c * dqj;
    }

    // Accumulate eigenvectors
    for (let i = 0; i < n; i++) {
      const vip = V[i][p];
      const viq = V[i][q];
      V[i][p] = c * vip + s * viq;
      V[i][q] = -s * vip + c * viq;
    }
  }

  const eigenvalues = new Array(n);
  for (let i = 0; i < n; i++) eigenvalues[i] = D[i][i];

  return { eigenvalues, eigenvectors: V };
}

/** Compute Pearson correlation matrix from an N x K data matrix. */
export function pearsonCorrelation(data: number[][]): number[][] {
  const n = data.length;
  const k = data[0].length;
  const means = new Array(k).fill(0);
  const stds = new Array(k).fill(0);

  // Compute means
  for (let j = 0; j < k; j++) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += data[i][j];
    means[j] = sum / n;
  }

  // Compute stds
  for (let j = 0; j < k; j++) {
    let sumSq = 0;
    for (let i = 0; i < n; i++) {
      const diff = data[i][j] - means[j];
      sumSq += diff * diff;
    }
    stds[j] = Math.sqrt(sumSq / n);
  }

  // Compute correlation matrix
  const corr: number[][] = Array.from({ length: k }, () => new Array(k).fill(0));
  for (let a = 0; a < k; a++) {
    corr[a][a] = 1;
    for (let b = a + 1; b < k; b++) {
      if (stds[a] < EPSILON || stds[b] < EPSILON) {
        corr[a][b] = 0;
        corr[b][a] = 0;
        continue;
      }
      let sum = 0;
      for (let i = 0; i < n; i++) {
        sum += (data[i][a] - means[a]) * (data[i][b] - means[b]);
      }
      const r = sum / (n * stds[a] * stds[b]);
      corr[a][b] = r;
      corr[b][a] = r;
    }
  }
  return corr;
}
