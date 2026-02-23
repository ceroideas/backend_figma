/**
 * Time-series transforms — fillGaps with date gap detection.
 * Fully implemented (was previously stubbed as `return rows`).
 */

import type { ExportRow } from '../../types/chart';
import type { FillGapsSpec } from './types';
import { parseDate, detectGranularity } from '../dates';
import type { TimeGranularity } from '../dates';

/**
 * Advance a date by one granularity step using UTC to avoid timezone bugs.
 */
function advanceDate(d: Date, granularity: TimeGranularity): Date {
  const result = new Date(d.getTime());
  switch (granularity) {
    case 'day':
      result.setUTCDate(result.getUTCDate() + 1);
      break;
    case 'month':
      result.setUTCMonth(result.getUTCMonth() + 1);
      break;
    case 'quarter':
      result.setUTCMonth(result.getUTCMonth() + 3);
      break;
    case 'year':
      result.setUTCFullYear(result.getUTCFullYear() + 1);
      break;
  }
  return result;
}

/**
 * Generate a date key string (ISO date portion) for comparison.
 */
function dateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Detect the original date format from a sample value and reproduce it for gap-filled rows.
 * Falls back to ISO yyyy-MM-dd format.
 */
function formatDateLike(d: Date, template: string): string {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();

  // Slash format: M/D/YYYY or MM/DD/YYYY
  if (/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(template)) {
    const zeroPad = /^\d{2}\//.test(template);
    const ms = zeroPad ? String(m).padStart(2, '0') : String(m);
    const ds = zeroPad ? String(day).padStart(2, '0') : String(day);
    return `${ms}/${ds}/${y}`;
  }
  // Dot format: D.M.YYYY or DD.MM.YYYY
  if (/^\d{1,2}\.\d{1,2}\.\d{2,4}$/.test(template)) {
    const zeroPad = /^\d{2}\./.test(template);
    const ds = zeroPad ? String(day).padStart(2, '0') : String(day);
    const ms = zeroPad ? String(m).padStart(2, '0') : String(m);
    return `${ds}.${ms}.${y}`;
  }
  // ISO: YYYY-MM-DD
  return d.toISOString().slice(0, 10);
}

/**
 * Fill gaps in time-series data by generating missing date entries.
 *
 * 1. Parses all dates using the shared parseDate
 * 2. Sorts by date
 * 3. Detects granularity
 * 4. Generates complete sequence from min to max date
 * 5. For each missing date:
 *    - 'zero': valueKeys = 0
 *    - 'forward': copy previous row's values
 *    - 'interpolate': linear interpolation between neighbors
 * 6. Preserves non-value/non-date columns from nearest existing row
 */
export function fillGaps(rows: ExportRow[], spec: FillGapsSpec): ExportRow[] {
  if (rows.length < 2) return rows;

  // Parse dates and pair with original rows
  const paired: Array<{ date: Date; row: ExportRow }> = [];
  for (const row of rows) {
    const raw = row[spec.dateKey];
    const d = parseDate(raw);
    if (d) {
      paired.push({ date: d, row });
    }
  }

  if (paired.length < 2) return rows;

  // Sort by date
  paired.sort((a, b) => a.date.getTime() - b.date.getTime());

  // Detect granularity from the sorted dates
  const dates = paired.map(p => p.date);
  const granularity = detectGranularity(dates);

  // Build lookup: dateKey → row
  const dateMap = new Map<string, ExportRow>();
  for (const p of paired) {
    dateMap.set(dateKey(p.date), p.row);
  }

  // Generate complete date sequence
  const allDates: Date[] = [];
  let current = new Date(paired[0].date.getTime());
  const end = paired[paired.length - 1].date.getTime();

  // Safety limit: prevent infinite loops (max 10000 steps)
  let safety = 0;
  while (current.getTime() <= end && safety < 10000) {
    allDates.push(new Date(current.getTime()));
    current = advanceDate(current, granularity);
    safety++;
  }

  if (safety >= 10000) {
    console.warn(
      `[fillGaps] Safety limit reached: ${safety} steps from ${paired[0].date.toISOString()} to ${paired[paired.length - 1].date.toISOString()} (granularity: ${granularity})`,
    );
  }

  // Detect the original date format from the first row
  const firstDateStr = String(paired[0].row[spec.dateKey] ?? '');

  // Build result with gaps filled
  const result: ExportRow[] = [];
  let lastExistingRow: ExportRow | null = null;

  for (let i = 0; i < allDates.length; i++) {
    const dk = dateKey(allDates[i]);
    const existing = dateMap.get(dk);

    if (existing) {
      result.push({ ...existing });
      lastExistingRow = existing;
    } else {
      // Create a gap-filled row
      const filled: ExportRow = {};

      // Copy non-value/non-date columns from the nearest existing row
      const template = lastExistingRow ?? paired[0].row;
      for (const [k, v] of Object.entries(template)) {
        if (k === spec.dateKey || spec.valueKeys.includes(k)) continue;
        filled[k] = v;
      }

      // Set the date column using the same format as the original data
      filled[spec.dateKey] = formatDateLike(allDates[i], firstDateStr);

      // Fill value columns based on method
      switch (spec.method) {
        case 'zero':
          for (const vk of spec.valueKeys) {
            filled[vk] = 0;
          }
          break;

        case 'forward':
          for (const vk of spec.valueKeys) {
            filled[vk] = lastExistingRow ? (lastExistingRow[vk] ?? 0) : 0;
          }
          break;

        case 'interpolate': {
          // Find previous and next existing rows
          let prevIdx = -1;
          let nextIdx = -1;

          for (let j = i - 1; j >= 0; j--) {
            if (dateMap.has(dateKey(allDates[j]))) { prevIdx = j; break; }
          }
          for (let j = i + 1; j < allDates.length; j++) {
            if (dateMap.has(dateKey(allDates[j]))) { nextIdx = j; break; }
          }

          if (prevIdx >= 0 && nextIdx >= 0) {
            const prevRow = dateMap.get(dateKey(allDates[prevIdx]))!;
            const nextRow = dateMap.get(dateKey(allDates[nextIdx]))!;
            const t = (i - prevIdx) / (nextIdx - prevIdx);

            for (const vk of spec.valueKeys) {
              const pvRaw = Number(prevRow[vk]);
              const nvRaw = Number(nextRow[vk]);
              const pv = isFinite(pvRaw) ? pvRaw : 0;
              const nv = isFinite(nvRaw) ? nvRaw : 0;
              filled[vk] = pv + (nv - pv) * t;
            }
          } else if (prevIdx >= 0) {
            // No next — forward fill
            const prevRow = dateMap.get(dateKey(allDates[prevIdx]))!;
            for (const vk of spec.valueKeys) {
              filled[vk] = prevRow[vk] ?? 0;
            }
          } else {
            // No prev — zero fill
            for (const vk of spec.valueKeys) {
              filled[vk] = 0;
            }
          }
          break;
        }
      }

      result.push(filled);
    }
  }

  return result;
}

/** Alias for backward compatibility. */
export const fillTimeGaps = fillGaps;
