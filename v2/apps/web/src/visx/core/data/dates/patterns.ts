/**
 * Single source of truth for date format patterns and numeric cleaning.
 * Every consumer imports from here — zero copies allowed elsewhere.
 */

/** Date format patterns used for recognizing date strings in unknown data. */
export const DATE_PATTERNS: Array<{ regex: RegExp; name: string }> = [
  { regex: /^\d{4}-\d{2}-\d{2}/, name: 'iso-full' },
  { regex: /^\d{4}-\d{2}$/, name: 'iso-month' },
  { regex: /^\d{1,2}[\/\.]\d{1,2}[\/\.]\d{2,4}$/, name: 'us-eu' },
  { regex: /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i, name: 'month-name' },
  { regex: /^\d{4}$/, name: 'year-only' },
  { regex: /^Q[1-4]\s?['\u2019]?\d{2,4}/i, name: 'quarter' },
];

/** Strips formatting characters from numeric strings. Single definition. */
export const NUMERIC_CLEAN = /[,$%\s]/g;

export function cleanNumericString(raw: string): string {
  return raw.replace(NUMERIC_CLEAN, '');
}
