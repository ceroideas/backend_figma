/**
 * Column Profiler — deterministic statistical analysis of ExportRow[] data.
 * Full scan for type inference (no voting thresholds). Quartiles + frequency analysis.
 */

import type { ExportRow } from '../../types/chart';
import type { TimeGranularity } from '../dates';
import { detectGranularity, isDateValue, cleanNumericString, parseDate as parseDateShared } from '../dates';

export interface ColumnProfile {
  key: string;
  inferredType: 'number' | 'date' | 'string' | 'boolean';
  nullCount: number;
  validCount: number;
  cardinality: number;
  isMonotonic: boolean;
  totalRows: number;
  // Numeric stats
  min?: number;
  max?: number;
  mean?: number;
  median?: number;
  stddev?: number;
  sum?: number;
  q1?: number;
  q3?: number;
  iqr?: number;
  // Date stats
  dateMin?: Date;
  dateMax?: Date;
  granularity?: TimeGranularity;
  // String/categorical stats
  maxLength?: number;
  mode?: string;
  topValues?: Array<{ value: string; count: number; pct: number }>;
}

/* ── Deterministic type inference — no voting thresholds ──────── */

function inferType(values: unknown[]): ColumnProfile['inferredType'] {
  const nonNull = values.filter(v => v != null && v !== '');
  if (nonNull.length === 0) return 'string';

  // Check if ALL non-null values are boolean
  if (nonNull.every(v => typeof v === 'boolean' || v === 'true' || v === 'false')) return 'boolean';

  // Check if ALL non-null values parse as numbers
  if (nonNull.every(v => {
    if (typeof v === 'number') return true;
    if (typeof v === 'string') {
      const cleaned = cleanNumericString(v);
      return cleaned !== '' && !isNaN(Number(cleaned));
    }
    return false;
  })) return 'number';

  // Check if ALL non-null values are valid dates
  if (nonNull.every(v => isDateValue(v))) return 'date';

  return 'string';
}

/* ── Quartile computation ────────────────────────────────────── */

function computeQuartiles(sorted: number[]): { q1: number; median: number; q3: number } | null {
  const n = sorted.length;
  if (n === 0) return null;

  const median = n % 2 === 0
    ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
    : sorted[Math.floor(n / 2)];

  const lowerHalf = sorted.slice(0, Math.floor(n / 2));
  const upperHalf = sorted.slice(Math.ceil(n / 2));

  const q1 = lowerHalf.length > 0
    ? lowerHalf.length % 2 === 0
      ? (lowerHalf[lowerHalf.length / 2 - 1] + lowerHalf[lowerHalf.length / 2]) / 2
      : lowerHalf[Math.floor(lowerHalf.length / 2)]
    : median;

  const q3 = upperHalf.length > 0
    ? upperHalf.length % 2 === 0
      ? (upperHalf[upperHalf.length / 2 - 1] + upperHalf[upperHalf.length / 2]) / 2
      : upperHalf[Math.floor(upperHalf.length / 2)]
    : median;

  return { q1, median, q3 };
}

/* ── Public API ──────────────────────────────────────────────── */

export function profileColumn(rows: ExportRow[], key: string): ColumnProfile {
  const values = rows.map(r => r[key]);
  const type = inferType(values);

  let nullCount = 0;
  let validCount = 0;
  const uniqueVals = new Set<string>();

  for (const v of values) {
    if (v == null || v === '') {
      nullCount++;
    } else {
      validCount++;
      uniqueVals.add(String(v));
    }
  }

  const profile: ColumnProfile = {
    key,
    inferredType: type,
    nullCount,
    validCount,
    cardinality: uniqueVals.size,
    isMonotonic: false,
    totalRows: rows.length,
  };

  if (type === 'number') {
    const nums: number[] = [];
    for (const v of values) {
      if (v == null || v === '') continue;
      const n = typeof v === 'number' ? v : Number(cleanNumericString(String(v)));
      if (!isNaN(n)) nums.push(n);
    }

    if (nums.length > 0) {
      const sorted = [...nums].sort((a, b) => a - b);
      profile.min = sorted[0];
      profile.max = sorted[sorted.length - 1];
      profile.sum = nums.reduce((a, b) => a + b, 0);
      profile.mean = profile.sum / nums.length;

      const quartiles = computeQuartiles(sorted);
      if (quartiles) {
        profile.median = quartiles.median;
        profile.q1 = quartiles.q1;
        profile.q3 = quartiles.q3;
        profile.iqr = quartiles.q3 - quartiles.q1;
      }

      if (nums.length > 1) {
        const mean = profile.mean;
        const variance = nums.reduce((acc, n) => acc + (n - mean) ** 2, 0) / (nums.length - 1);
        profile.stddev = Math.sqrt(variance);
      }

      // Check monotonic (on original order, not sorted)
      let increasing = true;
      let decreasing = true;
      for (let i = 1; i < nums.length; i++) {
        if (nums[i] < nums[i - 1]) increasing = false;
        if (nums[i] > nums[i - 1]) decreasing = false;
      }
      profile.isMonotonic = increasing || decreasing;
    }
  }

  if (type === 'date') {
    const dates: Date[] = [];
    for (const v of values) {
      if (v == null || v === '') continue;
      const d = parseDateShared(v);
      if (d) dates.push(d);
    }

    if (dates.length > 0) {
      const sorted = [...dates].sort((a, b) => a.getTime() - b.getTime());
      profile.dateMin = sorted[0];
      profile.dateMax = sorted[sorted.length - 1];
      profile.granularity = detectGranularity(dates);

      let increasing = true;
      let decreasing = true;
      for (let i = 1; i < dates.length; i++) {
        if (dates[i].getTime() < dates[i - 1].getTime()) increasing = false;
        if (dates[i].getTime() > dates[i - 1].getTime()) decreasing = false;
      }
      profile.isMonotonic = increasing || decreasing;
    }
  }

  if (type === 'string' || type === 'boolean') {
    let maxLen = 0;
    const freq = new Map<string, number>();

    for (const v of values) {
      if (v == null || v === '') continue;
      const s = String(v);
      if (s.length > maxLen) maxLen = s.length;
      freq.set(s, (freq.get(s) ?? 0) + 1);
    }

    profile.maxLength = maxLen;

    // Top values by frequency
    const sorted = [...freq.entries()].sort((a, b) => b[1] - a[1]);
    profile.topValues = sorted.slice(0, 5).map(([value, count]) => ({
      value,
      count,
      pct: validCount > 0 ? Math.round((count / validCount) * 10000) / 100 : 0,
    }));
    profile.mode = sorted.length > 0 ? sorted[0][0] : undefined;
  }

  return profile;
}

export function profileColumns(rows: ExportRow[]): ColumnProfile[] {
  if (rows.length === 0) return [];
  const keys = Object.keys(rows[0]);
  return keys.map(key => profileColumn(rows, key));
}
