/**
 * Shared formatting utilities for chart axes, tooltips, and labels.
 *
 * Instead of each chart defining its own inline `formatQuarter`, `formatDollars`, etc.,
 * charts import these auto-detecting formatters that adapt to the data.
 */

/* ═══════════════════════════════════════════════════════════════════════
   1. TIME / DATE FORMATTING
   ═══════════════════════════════════════════════════════════════════════ */

// TimeGranularity and detectTimeGranularity are now canonical in @core/data/dates.
// Re-exported here for backward compatibility.
import type { TimeGranularity } from '../data/dates';
import { detectGranularity } from '../data/dates';
export type { TimeGranularity };
export { detectGranularity as detectTimeGranularity };

// Local alias for use within this file
const detectTimeGranularity = detectGranularity;

/**
 * Create a date label formatter based on detected granularity.
 *
 * Usage:
 * ```ts
 * const fmt = createDateFormatter(allData.map(d => d.date));
 * <AxisBottom tickFormat={fmt} ... />
 * ```
 */
export function createDateFormatter(
  dates: Date[],
  granularityOverride?: TimeGranularity,
): (v: Date | { valueOf(): number }) => string {
  const g = granularityOverride ?? detectTimeGranularity(dates);

  return (v) => {
    const d = v instanceof Date ? v : new Date(v.valueOf());
    switch (g) {
      case 'year':
        return String(d.getFullYear());
      case 'quarter': {
        const qNum = Math.floor(d.getMonth() / 3) + 1;
        const yr = String(d.getFullYear()).slice(2);
        return `Q${qNum}'${yr}`;
      }
      case 'month':
        return d.toLocaleDateString('en', { month: 'short', timeZone: 'UTC' });
      case 'day':
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    }
  };
}

/**
 * Format a single date given a granularity (convenience for tooltip labels).
 */
export function formatDateLabel(d: Date, granularity: TimeGranularity): string {
  return createDateFormatter([], granularity)(d);
}

/* ═══════════════════════════════════════════════════════════════════════
   2. VALUE / NUMBER FORMATTING
   ═══════════════════════════════════════════════════════════════════════ */

export interface ValueFormatOptions {
  /** Prefix like '$' or ''. Defaults to '' */
  prefix?: string;
  /** Suffix like '%', ' ms', etc. Defaults to '' */
  suffix?: string;
  /** Force a specific tier instead of auto-detecting */
  tier?: 'raw' | 'K' | 'M' | 'B';
  /** Number of decimal places for the tier (default: auto) */
  decimals?: number;
  /** Show sign (+/-) for non-zero values */
  showSign?: boolean;
}

type ValueTier = 'raw' | 'K' | 'M' | 'B';

/**
 * Auto-detect the best tier for formatting based on the domain max.
 */
function autoTier(domainMax: number): ValueTier {
  const abs = Math.abs(domainMax);
  if (abs >= 1_000_000_000) return 'B';
  if (abs >= 1_000_000) return 'M';
  if (abs >= 10_000) return 'K';
  return 'raw';
}

/**
 * Auto-detect decimal precision based on tier and domain max.
 */
function autoDecimals(tier: ValueTier, domainMax: number): number {
  const abs = Math.abs(domainMax);
  switch (tier) {
    case 'B':
      return abs >= 10_000_000_000 ? 0 : 1;
    case 'M':
      return abs >= 10_000_000 ? 0 : 1;
    case 'K':
      return abs >= 100_000 ? 0 : 1;
    case 'raw':
      return abs >= 100 ? 0 : abs >= 1 ? 1 : 2;
  }
}

/**
 * Create a value formatter that auto-adapts to the data range.
 *
 * Usage:
 * ```ts
 * const fmt = createValueFormatter(yDomain[1], { prefix: '$' });
 * <AxisLeft tickFormat={fmt} ... />
 * // Also works for tooltips:
 * fmt(12345) // → "$12.3K" or "$12,345" depending on domain
 * ```
 */
export function createValueFormatter(
  domainMax: number,
  opts: ValueFormatOptions = {},
): (v: number | { valueOf(): number }) => string {
  const prefix = opts.prefix ?? '';
  const suffix = opts.suffix ?? '';
  const tier = opts.tier ?? autoTier(domainMax);
  const decimals = opts.decimals ?? autoDecimals(tier, domainMax);
  const showSign = opts.showSign ?? false;

  return (v) => {
    const n = typeof v === 'number' ? v : Number(v.valueOf());
    if (!isFinite(n)) return '\u2014';

    let scaled: number;
    let unit: string;
    switch (tier) {
      case 'B':
        scaled = n / 1_000_000_000;
        unit = 'B';
        break;
      case 'M':
        scaled = n / 1_000_000;
        unit = 'M';
        break;
      case 'K':
        scaled = n / 1_000;
        unit = 'K';
        break;
      default:
        scaled = n;
        unit = '';
    }

    const formatted = decimals > 0 ? scaled.toFixed(decimals) : String(Math.round(scaled));
    const sign = showSign && n > 0 ? '+' : '';
    return `${sign}${prefix}${formatted}${unit}${suffix}`;
  };
}

/**
 * Format a single value (convenience for tooltips / data labels).
 */
export function formatValue(
  v: number,
  domainMax: number,
  opts?: ValueFormatOptions,
): string {
  return createValueFormatter(domainMax, opts)(v);
}

/* ═══════════════════════════════════════════════════════════════════════
   3. PERCENTAGE FORMATTING
   ═══════════════════════════════════════════════════════════════════════ */

/**
 * Format a ratio (0–1) or already-percent value as a percentage string.
 */
export function formatPercent(
  value: number,
  /** Set true if value is already 0–100 rather than 0–1 */
  alreadyPercent = false,
  decimals = 1,
): string {
  const pct = alreadyPercent ? value : value * 100;
  return `${pct.toFixed(decimals)}%`;
}

/* ═══════════════════════════════════════════════════════════════════════
   4. COMPACT NUMBER (no prefix, just magnitude suffix)
   ═══════════════════════════════════════════════════════════════════════ */

/**
 * Compact number formatting (e.g., "1.2M", "450K", "83").
 * Useful for population, volume, counts — anything without a currency prefix.
 */
export function formatCompact(n: number, decimals?: number): string {
  if (!isFinite(n)) return '\u2014';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    const d = decimals ?? (abs >= 10_000_000_000 ? 0 : 1);
    return `${sign}${(abs / 1_000_000_000).toFixed(d)}B`;
  }
  if (abs >= 1_000_000) {
    const d = decimals ?? (abs >= 10_000_000 ? 0 : 1);
    return `${sign}${(abs / 1_000_000).toFixed(d)}M`;
  }
  if (abs >= 1_000) {
    const d = decimals ?? (abs >= 100_000 ? 0 : 1);
    return `${sign}${(abs / 1_000).toFixed(d)}K`;
  }
  return `${sign}${decimals != null ? abs.toFixed(decimals) : String(Math.round(abs))}`;
}

/* ═══════════════════════════════════════════════════════════════════════
   5. CURRENCY FORMATTING
   ═══════════════════════════════════════════════════════════════════════ */

/**
 * Format a number as currency using Intl.NumberFormat.
 */
export function formatCurrency(
  value: number,
  currency: 'USD' | 'EUR' | 'GBP' | 'JPY' = 'USD',
  decimals?: number,
): string {
  if (!isFinite(value)) return '\u2014';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals ?? (Math.abs(value) >= 1000 ? 0 : 2),
    maximumFractionDigits: decimals ?? 2,
  }).format(value);
}

/* ═══════════════════════════════════════════════════════════════════════
   6. ORDINAL FORMATTING
   ═══════════════════════════════════════════════════════════════════════ */

/**
 * Format a number as an ordinal: 1 → "1st", 2 → "2nd", 3 → "3rd", etc.
 */
export function formatOrdinal(n: number): string {
  const abs = Math.abs(Math.round(n));
  const suffix =
    abs % 100 >= 11 && abs % 100 <= 13
      ? 'th'
      : ['th', 'st', 'nd', 'rd'][abs % 10] ?? 'th';
  return `${Math.round(n)}${suffix}`;
}

/* ═══════════════════════════════════════════════════════════════════════
   7. DURATION FORMATTING
   ═══════════════════════════════════════════════════════════════════════ */

/**
 * Format seconds into human-readable duration: "2h 15m", "45s", "3d 4h".
 */
export function formatDuration(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '\u2014';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) {
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return s > 0 ? `${m}m ${s}s` : `${m}m`;
  }
  if (seconds < 86400) {
    const h = Math.floor(seconds / 3600);
    const m = Math.round((seconds % 3600) / 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  const d = Math.floor(seconds / 86400);
  const h = Math.round((seconds % 86400) / 3600);
  return h > 0 ? `${d}d ${h}h` : `${d}d`;
}

/* ═══════════════════════════════════════════════════════════════════════
   8. INTEGER FORMATTING
   ═══════════════════════════════════════════════════════════════════════ */

/**
 * Format a number as an integer with comma separators: 1234567 → "1,234,567".
 */
export function formatInteger(n: number): string {
  if (!isFinite(n)) return '\u2014';
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}
