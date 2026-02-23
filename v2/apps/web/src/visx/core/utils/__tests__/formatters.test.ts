import { describe, it, expect } from 'vitest';
import {
  createDateFormatter,
  createValueFormatter,
  formatPercent,
  formatCompact,
  formatOrdinal,
  formatDuration,
  formatInteger,
} from '../formatters';

describe('createDateFormatter', () => {
  it('formats year granularity', () => {
    const dates = [new Date('2020-01-01'), new Date('2021-01-01'), new Date('2022-01-01')];
    const fmt = createDateFormatter(dates);
    expect(fmt(dates[0])).toBe('2020');
  });

  it('formats month granularity', () => {
    const dates = [new Date('2020-01-15'), new Date('2020-02-15'), new Date('2020-03-15')];
    const fmt = createDateFormatter(dates, 'month');
    expect(fmt(dates[0])).toBe('Jan');
  });

  it('formats quarter granularity', () => {
    const dates = [new Date('2020-01-01'), new Date('2020-04-01'), new Date('2020-07-01')];
    const fmt = createDateFormatter(dates, 'quarter');
    expect(fmt(dates[0])).toBe("Q1'20");
  });

  it('formats day granularity with UTC', () => {
    const d = new Date('2020-03-15T00:00:00Z');
    const fmt = createDateFormatter([], 'day');
    expect(fmt(d)).toBe('Mar 15');
  });
});

describe('createValueFormatter', () => {
  it('formats billions', () => {
    const fmt = createValueFormatter(5_000_000_000);
    expect(fmt(2_500_000_000)).toBe('2.5B');
  });

  it('formats millions', () => {
    const fmt = createValueFormatter(5_000_000);
    expect(fmt(2_500_000)).toBe('2.5M');
  });

  it('formats thousands', () => {
    const fmt = createValueFormatter(50_000);
    expect(fmt(12_345)).toBe('12.3K');
  });

  it('formats raw values', () => {
    const fmt = createValueFormatter(50);
    expect(fmt(42.3)).toBe('42.3');
  });

  it('applies prefix and suffix', () => {
    const fmt = createValueFormatter(100, { prefix: '$', suffix: '/mo' });
    expect(fmt(42)).toBe('$42/mo');
  });

  it('handles NaN and Infinity', () => {
    const fmt = createValueFormatter(100);
    expect(fmt(NaN)).toBe('\u2014');
    expect(fmt(Infinity)).toBe('\u2014');
    expect(fmt(-Infinity)).toBe('\u2014');
  });

  it('shows sign when requested', () => {
    const fmt = createValueFormatter(100, { showSign: true });
    expect(fmt(42)).toBe('+42');
    expect(fmt(-5)).toBe('-5');
    expect(fmt(0)).toBe('0');
  });
});

describe('formatPercent', () => {
  it('formats ratio as percent', () => {
    expect(formatPercent(0.756)).toBe('75.6%');
  });

  it('formats already-percent values', () => {
    expect(formatPercent(75.6, true)).toBe('75.6%');
  });

  it('respects decimal precision', () => {
    expect(formatPercent(0.1234, false, 2)).toBe('12.34%');
  });
});

describe('formatCompact', () => {
  it('formats millions', () => {
    expect(formatCompact(2_500_000)).toBe('2.5M');
  });

  it('formats thousands', () => {
    expect(formatCompact(12_300)).toBe('12.3K');
  });

  it('formats small numbers', () => {
    expect(formatCompact(42)).toBe('42');
  });

  it('handles NaN and Infinity', () => {
    expect(formatCompact(NaN)).toBe('\u2014');
    expect(formatCompact(Infinity)).toBe('\u2014');
  });

  it('handles negative numbers', () => {
    expect(formatCompact(-1_500_000)).toBe('-1.5M');
  });
});

describe('formatOrdinal', () => {
  it('formats ordinals correctly', () => {
    expect(formatOrdinal(1)).toBe('1st');
    expect(formatOrdinal(2)).toBe('2nd');
    expect(formatOrdinal(3)).toBe('3rd');
    expect(formatOrdinal(4)).toBe('4th');
    expect(formatOrdinal(11)).toBe('11th');
    expect(formatOrdinal(12)).toBe('12th');
    expect(formatOrdinal(13)).toBe('13th');
    expect(formatOrdinal(21)).toBe('21st');
    expect(formatOrdinal(22)).toBe('22nd');
  });
});

describe('formatDuration', () => {
  it('formats seconds', () => {
    expect(formatDuration(45)).toBe('45s');
  });

  it('formats minutes and seconds', () => {
    expect(formatDuration(125)).toBe('2m 5s');
  });

  it('formats hours and minutes', () => {
    expect(formatDuration(7500)).toBe('2h 5m');
  });

  it('formats days and hours', () => {
    expect(formatDuration(90000)).toBe('1d 1h');
  });

  it('handles NaN and negative', () => {
    expect(formatDuration(NaN)).toBe('\u2014');
    expect(formatDuration(-5)).toBe('\u2014');
  });
});

describe('formatInteger', () => {
  it('formats with commas', () => {
    expect(formatInteger(1234567)).toBe('1,234,567');
  });

  it('handles Infinity', () => {
    expect(formatInteger(Infinity)).toBe('\u2014');
  });
});
