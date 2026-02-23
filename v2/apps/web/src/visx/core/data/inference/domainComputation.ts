/**
 * Domain computation — deterministic min/max/padded ranges.
 * Uses reduce() instead of Math.min/max spread to avoid stack overflow on large datasets.
 */

import type { ExportRow } from '../../types/chart';

/** Compute [min, max] from a numeric column with optional padding. */
export function computeNumericDomain(
  rows: ExportRow[],
  key: string,
  padding = 0.05,
): [number, number] {
  const values = rows
    .map(r => r[key] == null || r[key] === '' ? NaN : Number(r[key]))
    .filter(v => isFinite(v));
  if (values.length === 0) return [0, 1];
  const min = values.reduce((a, b) => Math.min(a, b), Infinity);
  const max = values.reduce((a, b) => Math.max(a, b), -Infinity);
  // 3E: When all values are the same, scale padding relative to the value
  const range = max === min ? (Math.abs(max) * 0.1 || 1) : max - min;
  return [min - range * padding, max + range * padding];
}

/**
 * Compute domain from zero with padding.
 * Handles all-negative, all-positive, and mixed cases correctly.
 */
export function computeNumericDomainFromZero(
  rows: ExportRow[],
  key: string,
  padding = 0.1,
): [number, number] {
  const values = rows
    .map(r => r[key] == null || r[key] === '' ? NaN : Number(r[key]))
    .filter(v => isFinite(v));
  if (values.length === 0) return [0, 1];
  const max = values.reduce((a, b) => Math.max(a, b), -Infinity);
  const min = values.reduce((a, b) => Math.min(a, b), Infinity);
  if (min >= 0) return [0, max + Math.abs(max) * padding];
  if (max <= 0) return [min - Math.abs(min) * padding, 0];
  // Mixed-sign: preserve zero in the range
  return [min - Math.abs(min) * padding, max + Math.abs(max) * padding];
}

/** Unique string values from a column, preserving insertion order. */
export function computeCategoricalDomain(rows: ExportRow[], key: string): string[] {
  const seen = new Set<string>();
  for (const row of rows) {
    if (row[key] == null || row[key] === '') continue;
    seen.add(String(row[key]));
  }
  return Array.from(seen);
}
