/**
 * Column detection — deterministic, exact-match only.
 * Merged from rowMapping.ts + inferMapping.ts. Zero fuzzy matching.
 */

import type { ExportRow } from '../../types/chart';
import type { DataPoint } from '../../types/recommendation';
import { isDateValue, cleanNumericString } from '../dates';

/* ── Type predicates ─────────────────────────────────────────── */

/** Check if a column is numeric — full scan, null-tolerant. */
export function isNumericColumn(rows: ExportRow[], key: string): boolean {
  let validCount = 0;
  for (const row of rows) {
    const v = row[key];
    if (v == null || v === '') continue;
    if (typeof v === 'number') { validCount++; continue; }
    if (typeof v === 'string') {
      const cleaned = cleanNumericString(v);
      if (cleaned === '' || isNaN(Number(cleaned))) return false;
      validCount++;
    } else {
      return false;
    }
  }
  return validCount > 0;
}

/** Check if a column contains date values — full scan, null-tolerant. */
export function isDateColumn(rows: ExportRow[], key: string): boolean {
  let validCount = 0;
  for (const row of rows) {
    const v = row[key];
    if (v == null || v === '') continue;
    if (!isDateValue(v)) return false;
    validCount++;
  }
  return validCount > 0;
}

/* ── Column key helpers ──────────────────────────────────────── */

function getKeys(rows: ExportRow[]): string[] {
  if (rows.length === 0) return [];
  // Collect keys across all rows to handle sparse/heterogeneous objects
  // (e.g. row 0 has "Actual" but not "Forecast", row 1 has "Forecast" but not "Actual")
  const seen = new Set<string>();
  for (const row of rows) {
    for (const k of Object.keys(row)) {
      seen.add(k);
    }
  }
  return Array.from(seen);
}

/** Find the first non-null value for a key across all rows. */
function firstValue(rows: ExportRow[], key: string): string | number | undefined {
  for (const row of rows) {
    const v = row[key];
    if (v != null && v !== '') return v;
  }
  return undefined;
}

/* ── Core matching — EXACT match only ─────────────────────────── */

/**
 * Find a column by exact case-insensitive alias match.
 * Returns null if no match — caller handles unmapped field explicitly.
 * No substring matching. No positional fallback.
 */
export function findColumn(
  rows: ExportRow[],
  aliases: string[],
  typePred?: (v: string | number) => boolean,
): string | null {
  const keys = getKeys(rows);
  const lower = aliases.map(a => a.toLowerCase());

  // Step 1: Case-insensitive exact match
  for (const key of keys) {
    if (lower.includes(key.toLowerCase())) return key;
  }

  // Step 2: Type-based fallback only if explicit type predicate provided
  if (typePred && rows.length > 0) {
    for (const key of keys) {
      const v = firstValue(rows, key);
      if (v != null && typePred(v)) return key;
    }
  }

  return null;
}

/** Find best string column by alias matching or first string column. */
export function findStringColumn(
  rows: ExportRow[],
  aliases: string[] = ['label', 'name', 'category', 'group'],
): string | null {
  return findColumn(rows, aliases, v => typeof v === 'string');
}

/** Find best numeric column by alias matching or first numeric column. */
export function findNumericColumn(
  rows: ExportRow[],
  aliases: string[] = ['value', 'amount', 'count', 'total'],
): string | null {
  return findColumn(rows, aliases, v => typeof v === 'number');
}

/** Find best date column — prefers validated date-like columns, falls back to alias match. */
export function findDateColumn(
  rows: ExportRow[],
  aliases: string[] = ['date', 'month', 'period', 'time', 'year', 'quarter'],
): string | null {
  if (rows.length === 0) return null;
  const keys = getKeys(rows);

  // First: columns whose values actually look like dates
  for (const key of keys) {
    if (typeof firstValue(rows, key) === 'string' && isDateColumn(rows, key)) return key;
  }

  // Fallback: string column whose name matches date aliases
  return findColumn(rows, aliases, v => typeof v === 'string');
}

/* ── Column listing ──────────────────────────────────────────── */

/** List all string-typed columns. */
export function stringColumns(rows: ExportRow[]): string[] {
  if (rows.length === 0) return [];
  return getKeys(rows).filter(k => typeof firstValue(rows, k) === 'string');
}

/** List all numeric-typed columns. */
export function numericColumns(rows: ExportRow[]): string[] {
  if (rows.length === 0) return [];
  return getKeys(rows).filter(k => typeof firstValue(rows, k) === 'number');
}

/** All numeric columns except those already claimed. */
export function remainingNumericColumns(rows: ExportRow[], exclude: string[]): string[] {
  const excl = new Set(exclude.map(e => e.toLowerCase()));
  return numericColumns(rows).filter(k => !excl.has(k.toLowerCase()));
}

/* ── Legacy data shape check ─────────────────────────────────── */

/** Check if data is legacy DataPoint[] shape. */
export function isDataPointArray(data: unknown): data is DataPoint[] {
  if (!Array.isArray(data) || data.length === 0) return false;
  const first = data[0];
  return (
    typeof first === 'object' &&
    first !== null &&
    'label' in first &&
    'value' in first &&
    typeof (first as DataPoint).label === 'string' &&
    typeof (first as DataPoint).value === 'number'
  );
}

/* ── High-level schema analysis ──────────────────────────────── */

import { parseDate } from '../dates';

export interface RowSchema {
  dateCol: string | null;
  labelCol: string | null;
  numericCols: string[];
  stringCols: string[];
  dates: (Date | null)[];
  validDates: Date[];
  rowCount: number;
}

/**
 * Analyze incoming rows and detect column types.
 * Charts call this once and extract what they need.
 */
export function analyzeColumns(rows: ExportRow[]): RowSchema {
  if (!rows.length) {
    return { dateCol: null, labelCol: null, numericCols: [], stringCols: [], dates: [], validDates: [], rowCount: 0 };
  }

  const allKeys = getKeys(rows);
  const strCols = allKeys.filter(k => typeof firstValue(rows, k) === 'string');
  const numCols = allKeys.filter(k => typeof firstValue(rows, k) === 'number');

  const dateCol = findDateColumn(rows);
  const labelCol = strCols.find(k => k !== dateCol) ?? null;

  const dates: (Date | null)[] = dateCol
    ? rows.map(r => parseDate(String(r[dateCol] ?? '')))
    : [];
  const validDates = dates
    .filter((d): d is Date => d !== null)
    .sort((a, b) => a.getTime() - b.getTime());

  return {
    dateCol,
    labelCol,
    numericCols: numCols,
    stringCols: strCols,
    dates,
    validDates,
    rowCount: rows.length,
  };
}

/** @deprecated Use analyzeColumns instead */
export const analyzeRows = analyzeColumns;

/** Generate sequential monthly dates as fallback when no date column exists. */
export function generateDates(count: number, startYear = 2024): Date[] {
  return Array.from({ length: count }, (_, i) => {
    const year = startYear + Math.floor(i / 12);
    const month = i % 12;
    return new Date(Date.UTC(year, month, 1));
  });
}
