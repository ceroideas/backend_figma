/**
 * Transform presets — common transform recipes as one-liner functions.
 */

import type { TransformStep, AggFn } from './types';

export const PRESETS = {
  /** Wide -> long format (unpivot) for multi-series charts. */
  wideToLong: (idCols: string[], seriesName = 'series', valueName = 'value'): TransformStep[] => [
    { type: 'unpivot', spec: { idColumns: idCols, nameColumn: seriesName, valueColumn: valueName } },
  ],

  /** Group + aggregate for summary charts. */
  aggregate: (groupKey: string, valueKey: string, fn: AggFn = 'sum'): TransformStep[] => [
    { type: 'groupBy', spec: { keys: [groupKey], aggregations: { [valueKey]: fn } } },
  ],

  /** Sort descending + take top N. */
  topItems: (valueKey: string, n: number): TransformStep[] => [
    { type: 'topN', spec: { key: valueKey, n, direction: 'top' } },
  ],

  /** Running cumulative sum. */
  cumulative: (valueKey: string, outputKey = `${valueKey}_cumulative`): TransformStep[] => [
    { type: 'window', spec: [{ key: valueKey, fn: 'cumsum', outputKey }] },
  ],

  /** Normalize to [0, 1] range. */
  normalize: (valueKey: string, outputKey = `${valueKey}_normalized`): TransformStep[] => [
    { type: 'window', spec: [{ key: valueKey, fn: 'normalize', outputKey }] },
  ],

  /** Fill missing time periods. */
  fillMissing: (dateKey: string, valueKeys: string[], method: 'zero' | 'interpolate' | 'forward' = 'zero'): TransformStep[] => [
    { type: 'fillGaps', spec: { dateKey, valueKeys, method } },
  ],
};
