/**
 * Consolidated date parsing — single implementation for the entire codebase.
 * Handles ISO, month names (Jan-24, February 2024), quarters, slash/dot formats.
 */

import { DATE_PATTERNS } from './patterns';

const MONTH_NAMES = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];

/** Resolve a 2-digit year to 4-digit: <70 → 2000s, >=70 → 1900s */
export function resolveYear(twoDigitYear: number): number {
  return twoDigitYear < 70 ? 2000 + twoDigitYear : 1900 + twoDigitYear;
}

/**
 * Parse an arbitrary date string or numeric value defensively.
 * Returns null on failure rather than an invalid Date.
 */
export function parseDate(raw: unknown, hint?: 'auto' | 'iso' | 'us' | 'eu' | 'excel' | 'unix'): Date | null {
  if (raw == null) return null;

  // Number inputs: Excel serial or Unix timestamp
  if (typeof raw === 'number') {
    if (raw > 1e12 && raw < 1e16) {
      // Millisecond timestamp (check first — ranges were overlapping)
      const d = new Date(raw);
      return isNaN(d.getTime()) ? null : d;
    }
    if (raw > 1e9 && raw <= 1e12) {
      // Unix timestamp in seconds
      const d = new Date(raw * 1000);
      return isNaN(d.getTime()) ? null : d;
    }
    if (raw > 30000 && raw < 60000) {
      // Excel serial date
      const ms = (raw - 25569) * 86400000;
      const d = new Date(ms);
      return isNaN(d.getTime()) ? null : d;
    }
    return null;
  }

  const str = String(raw).trim();
  if (!str) return null;

  // Month name abbreviations: "Jan", "Feb 2024", "January 2024", "Jan-24"
  const monthMatch = str.match(/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-,]*(\d{2,4})?$/i);
  if (monthMatch) {
    const monthIdx = MONTH_NAMES.indexOf(monthMatch[1].toLowerCase());
    if (monthIdx >= 0) {
      let year = monthMatch[2] ? parseInt(monthMatch[2], 10) : new Date().getFullYear();
      if (year < 100) year = resolveYear(year);
      return new Date(Date.UTC(year, monthIdx, 1));
    }
  }

  // Quarter: "Q1 2024", "Q3'25", "Q1 '24"
  const quarterMatch = str.match(/^Q([1-4])\s*['\u2019]?(\d{2,4})$/i);
  if (quarterMatch) {
    let year = parseInt(quarterMatch[2], 10);
    if (year < 100) year = resolveYear(year);
    const q = parseInt(quarterMatch[1], 10);
    return new Date(Date.UTC(year, (q - 1) * 3, 1));
  }

  // ISO: 2024-01-15, 2024-01
  if (/^\d{4}-\d{2}(-\d{2})?/.test(str)) {
    const padded = str.length === 7 ? str + '-01' : str;
    const d = new Date(padded + (padded.length === 10 ? 'T00:00:00Z' : ''));
    return isNaN(d.getTime()) ? null : d;
  }

  // Year only: 2024
  if (/^\d{4}$/.test(str)) {
    return new Date(Date.UTC(parseInt(str, 10), 0, 1));
  }

  // Slash/dot date formats: MM/DD/YYYY or DD.MM.YYYY
  const slashMatch = str.match(/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{2,4})$/);
  if (slashMatch) {
    const a = Number(slashMatch[1]);
    const b = Number(slashMatch[2]);
    let year = Number(slashMatch[3]);
    if (year < 100) year = resolveYear(year);
    // EU hint: DD/MM/YYYY; otherwise default to US: MM/DD/YYYY
    if (hint === 'eu') {
      return new Date(Date.UTC(year, b - 1, a));
    }
    return new Date(Date.UTC(year, a - 1, b));
  }

  // Fallback: native Date.parse
  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
}

/**
 * Predicate: does this value look like a date?
 * Uses DATE_PATTERNS for string values; also accepts Date instances.
 */
export function isDateValue(raw: unknown): boolean {
  if (raw instanceof Date) return !isNaN(raw.getTime());
  if (typeof raw === 'number') {
    // Excel serial date or Unix timestamp ranges
    return (raw > 30000 && raw < 60000) || (raw > 1e9 && raw < 1e16);
  }
  if (typeof raw !== 'string') return false;
  return DATE_PATTERNS.some(p => p.regex.test(raw));
}
