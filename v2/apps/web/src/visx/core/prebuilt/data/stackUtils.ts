/**
 * Stack computation utilities for bar, line, and area charts.
 */
import type { CartesianData, StackedSeries, StackedValue } from '../types';

/**
 * Compute cumulative stacked values for each series.
 * Each category sums previous series values as y0, with y1 = y0 + value.
 */
export function computeStacks(data: CartesianData, visibleKeys?: Set<string>): StackedSeries[] {
  const { categories, series } = data;
  const filtered = visibleKeys
    ? series.filter(s => visibleKeys.has(s.key))
    : series;

  const result: StackedSeries[] = [];
  const cumulative = new Float64Array(categories.length);

  for (const s of filtered) {
    const stacks: StackedValue[] = [];
    for (let i = 0; i < categories.length; i++) {
      const value = s.values[i] ?? 0;
      const y0 = cumulative[i];
      const y1 = y0 + value;
      stacks.push({ y0, y1, value });
      cumulative[i] = y1;
    }
    result.push({ key: s.key, label: s.label, stacks });
  }

  return result;
}

/**
 * Normalize stacked values so each category sums to 100%.
 */
export function computeStacked100(data: CartesianData, visibleKeys?: Set<string>): StackedSeries[] {
  const { categories, series } = data;
  const filtered = visibleKeys
    ? series.filter(s => visibleKeys.has(s.key))
    : series;

  // Compute totals per category
  const totals = new Float64Array(categories.length);
  for (const s of filtered) {
    for (let i = 0; i < categories.length; i++) {
      totals[i] += Math.abs(s.values[i] ?? 0);
    }
  }

  const result: StackedSeries[] = [];
  const cumulative = new Float64Array(categories.length);

  for (const s of filtered) {
    const stacks: StackedValue[] = [];
    for (let i = 0; i < categories.length; i++) {
      const raw = s.values[i] ?? 0;
      const total = totals[i];
      const value = total > 0 ? (raw / total) * 100 : 0;
      const y0 = cumulative[i];
      const y1 = y0 + value;
      stacks.push({ y0, y1, value });
      cumulative[i] = y1;
    }
    result.push({ key: s.key, label: s.label, stacks });
  }

  return result;
}

/**
 * Get the maximum stacked y1 value across all categories.
 */
export function getStackMax(stacked: StackedSeries[]): number {
  let max = 0;
  for (const s of stacked) {
    for (const st of s.stacks) {
      if (st.y1 > max) max = st.y1;
    }
  }
  return max;
}
