/**
 * Time granularity detection for date arrays.
 * Moved from formatters.ts to be part of the dates/ single source of truth.
 */

export type TimeGranularity = 'year' | 'quarter' | 'month' | 'day';

/**
 * Detect the granularity of a set of dates.
 * Uses UTC methods throughout to avoid timezone bugs.
 */
export function detectGranularity(dates: Date[]): TimeGranularity {
  if (dates.length === 0) return 'month';

  const valid = dates.filter(d => !isNaN(d.getTime()));
  if (valid.length === 0) return 'month';

  const allJan1 = valid.every(d => d.getUTCMonth() === 0 && d.getUTCDate() === 1);
  if (allJan1) return 'year';

  const allQuarterStart = valid.every(
    d => d.getUTCMonth() % 3 === 0 && d.getUTCDate() === 1,
  );
  if (allQuarterStart) return 'quarter';

  const allFirst = valid.every(d => d.getUTCDate() === 1);
  if (allFirst) return 'month';

  return 'day';
}
