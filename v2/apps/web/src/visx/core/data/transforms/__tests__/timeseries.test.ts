import { describe, it, expect } from 'vitest';
import { fillGaps } from '../timeseries';

describe('fillGaps', () => {
  it('returns rows unchanged when fewer than 2 rows', () => {
    const rows = [{ date: '2024-01-01', value: 10 }];
    expect(fillGaps(rows, { dateKey: 'date', valueKeys: ['value'], method: 'zero' })).toEqual(rows);
  });

  it('fills missing months with zero', () => {
    const rows = [
      { date: '2024-01-01', value: 10 },
      { date: '2024-03-01', value: 30 },
    ];
    const result = fillGaps(rows, { dateKey: 'date', valueKeys: ['value'], method: 'zero' });
    expect(result).toHaveLength(3);
    expect(result[1].value).toBe(0);
    expect(result[1].date).toBe('2024-02-01');
  });

  it('fills missing months with forward fill', () => {
    const rows = [
      { date: '2024-01-01', value: 10 },
      { date: '2024-03-01', value: 30 },
    ];
    const result = fillGaps(rows, { dateKey: 'date', valueKeys: ['value'], method: 'forward' });
    expect(result[1].value).toBe(10);
  });

  it('fills missing months with interpolation', () => {
    const rows = [
      { date: '2024-01-01', value: 10 },
      { date: '2024-03-01', value: 30 },
    ];
    const result = fillGaps(rows, { dateKey: 'date', valueKeys: ['value'], method: 'interpolate' });
    expect(result[1].value).toBeCloseTo(20, 0);
  });

  it('preserves date format (slash)', () => {
    const rows = [
      { date: '01/01/2024', value: 10 },
      { date: '03/01/2024', value: 30 },
    ];
    const result = fillGaps(rows, { dateKey: 'date', valueKeys: ['value'], method: 'zero' });
    expect(result[1].date).toBe('02/01/2024');
  });

  it('handles yearly gaps', () => {
    const rows = [
      { date: '2020-01-01', value: 100 },
      { date: '2023-01-01', value: 400 },
    ];
    const result = fillGaps(rows, { dateKey: 'date', valueKeys: ['value'], method: 'zero' });
    expect(result).toHaveLength(4);
    expect(result[1].value).toBe(0);
    expect(result[2].value).toBe(0);
  });

  it('does not create duplicate rows when no gaps exist', () => {
    const rows = [
      { date: '2024-01-01', value: 10 },
      { date: '2024-02-01', value: 20 },
      { date: '2024-03-01', value: 30 },
    ];
    const result = fillGaps(rows, { dateKey: 'date', valueKeys: ['value'], method: 'zero' });
    expect(result).toHaveLength(3);
  });
});
