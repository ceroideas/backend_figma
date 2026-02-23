import { describe, it, expect } from 'vitest';
import { computeStacks, computeStacked100, getStackMax } from '../data/stackUtils';
import type { CartesianData } from '../types';

const DATA: CartesianData = {
  categories: ['A', 'B', 'C'],
  series: [
    { key: 's1', label: 'Series 1', values: [10, 20, 30] },
    { key: 's2', label: 'Series 2', values: [5, 15, 25] },
    { key: 's3', label: 'Series 3', values: [3, 7, 12] },
  ],
};

describe('computeStacks', () => {
  it('computes cumulative y0/y1 per category', () => {
    const result = computeStacks(DATA);
    expect(result).toHaveLength(3);

    // First series: y0=0, y1=value
    expect(result[0].stacks[0]).toEqual({ y0: 0, y1: 10, value: 10 });
    expect(result[0].stacks[1]).toEqual({ y0: 0, y1: 20, value: 20 });

    // Second series: y0 = previous y1
    expect(result[1].stacks[0]).toEqual({ y0: 10, y1: 15, value: 5 });
    expect(result[1].stacks[1]).toEqual({ y0: 20, y1: 35, value: 15 });

    // Third series stacks on top of second
    expect(result[2].stacks[0]).toEqual({ y0: 15, y1: 18, value: 3 });
  });

  it('filters by visible keys', () => {
    const visible = new Set(['s1', 's3']);
    const result = computeStacks(DATA, visible);
    expect(result).toHaveLength(2);
    expect(result[0].key).toBe('s1');
    expect(result[1].key).toBe('s3');
    // s3 stacks on s1 (s2 is hidden)
    expect(result[1].stacks[0]).toEqual({ y0: 10, y1: 13, value: 3 });
  });

  it('handles null values as 0', () => {
    const data: CartesianData = {
      categories: ['A'],
      series: [
        { key: 's1', label: 'S1', values: [null] },
        { key: 's2', label: 'S2', values: [10] },
      ],
    };
    const result = computeStacks(data);
    expect(result[0].stacks[0]).toEqual({ y0: 0, y1: 0, value: 0 });
    expect(result[1].stacks[0]).toEqual({ y0: 0, y1: 10, value: 10 });
  });
});

describe('computeStacked100', () => {
  it('normalizes to 100% per category', () => {
    const result = computeStacked100(DATA);
    // Category A: total = 10+5+3 = 18
    const catATotal = result.reduce((sum, s) => sum + s.stacks[0].value, 0);
    expect(catATotal).toBeCloseTo(100, 5);

    // Last series y1 should be ~100
    const lastSeries = result[result.length - 1];
    expect(lastSeries.stacks[0].y1).toBeCloseTo(100, 5);
  });

  it('handles zero-sum category', () => {
    const data: CartesianData = {
      categories: ['A'],
      series: [
        { key: 's1', label: 'S1', values: [0] },
        { key: 's2', label: 'S2', values: [0] },
      ],
    };
    const result = computeStacked100(data);
    expect(result[0].stacks[0].value).toBe(0);
    expect(result[1].stacks[0].value).toBe(0);
  });
});

describe('getStackMax', () => {
  it('returns maximum y1 across all stacked series', () => {
    const stacked = computeStacks(DATA);
    const max = getStackMax(stacked);
    // Category C: 30+25+12 = 67
    expect(max).toBe(67);
  });

  it('returns 0 for empty stacks', () => {
    expect(getStackMax([])).toBe(0);
  });
});
