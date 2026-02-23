import type { ExportRow } from '@core/types';
import { padDomain } from '@core/utils/domainPad';
import { findColumn, findNumericColumn } from '@core/data';

export interface KagiSegment {
  x: number;      // column index (horizontal position)
  y1: number;     // start price of vertical line
  y2: number;     // end price of vertical line
  type: 'yang' | 'yin';
}

/* ~50 daily closing prices, volatile movement between $45-$65, starting at $50 */
const dailyPrices: number[] = [
  50.00, 50.80, 51.50, 52.30, 51.70, 50.90, 49.80, 48.60, 47.50, 46.20,
  45.80, 46.50, 47.80, 49.20, 50.60, 52.10, 53.80, 55.20, 54.60, 53.40,
  52.00, 51.10, 50.30, 49.00, 48.20, 49.50, 51.30, 53.00, 54.80, 56.50,
  58.20, 59.70, 61.30, 60.10, 58.50, 57.00, 55.80, 56.90, 58.40, 60.20,
  62.00, 63.50, 64.80, 63.20, 61.50, 59.80, 58.00, 59.40, 61.20, 63.00,
];

const REVERSAL_AMOUNT = 2;

/**
 * Construct Kagi segments from raw price data.
 *
 * Algorithm:
 * 1. Start with the first price and draw in the initial direction.
 * 2. Continue the current vertical line as long as price moves in the same direction.
 * 3. When price reverses by >= REVERSAL_AMOUNT, step horizontally and start a new vertical.
 * 4. Yang/Yin transitions: if a new upward segment breaks above the previous yang shoulder
 *    (previous local high), switch to yang. If a new downward segment breaks below the
 *    previous yin waist (previous local low), switch to yin.
 */
function buildKagiSegments(prices: number[]): KagiSegment[] {
  if (prices.length < 2) return [];

  const segments: KagiSegment[] = [];

  // Determine initial direction
  let direction: 'up' | 'down' = prices[1] >= prices[0] ? 'up' : 'down';
  let currentStart = prices[0];
  let currentEnd = prices[1];
  let column = 0;

  // Track shoulders (local highs) and waists (local lows)
  let prevShoulder = -Infinity; // previous local high where a down-reversal happened
  let prevWaist = Infinity;     // previous local low where an up-reversal happened
  let currentType: 'yang' | 'yin' = 'yang'; // start bullish

  for (let i = 2; i < prices.length; i++) {
    const price = prices[i];

    if (direction === 'up') {
      if (price >= currentEnd) {
        // Price continues upward, extend the line
        currentEnd = price;
      } else if (currentEnd - price >= REVERSAL_AMOUNT) {
        // Reversal detected: record the current shoulder
        prevShoulder = currentEnd;

        // Check yin transition: if we break below previous waist
        let newType: 'yang' | 'yin' = currentType;
        if (price < prevWaist) {
          newType = 'yin';
        }

        // Emit the upward segment
        segments.push({ x: column, y1: currentStart, y2: currentEnd, type: currentType });

        // Start new downward segment
        column++;
        currentStart = currentEnd;
        currentEnd = price;
        direction = 'down';
        currentType = newType;
      }
      // else: reversal too small, ignore
    } else {
      // direction === 'down'
      if (price <= currentEnd) {
        // Price continues downward, extend the line
        currentEnd = price;
      } else if (price - currentEnd >= REVERSAL_AMOUNT) {
        // Reversal detected: record the current waist
        prevWaist = currentEnd;

        // Check yang transition: if we break above previous shoulder
        let newType: 'yang' | 'yin' = currentType;
        if (price > prevShoulder) {
          newType = 'yang';
        }

        // Emit the downward segment
        segments.push({ x: column, y1: currentStart, y2: currentEnd, type: currentType });

        // Start new upward segment
        column++;
        currentStart = currentEnd;
        currentEnd = price;
        direction = 'up';
        currentType = newType;
      }
    }
  }

  // Emit the final in-progress segment
  segments.push({ x: column, y1: currentStart, y2: currentEnd, type: currentType });

  return segments;
}

export const kagiSegments: KagiSegment[] = buildKagiSegments(dailyPrices);

/* Accessors */
export const getX = (d: KagiSegment) => d.x;
export const getY1 = (d: KagiSegment) => d.y1;
export const getY2 = (d: KagiSegment) => d.y2;

/* Domains */
export const xDomain = [0, Math.max(...kagiSegments.map(getX))] as [number, number];

const allPrices = kagiSegments.flatMap((s) => [s.y1, s.y2]);
const minPrice = Math.min(...allPrices);
const maxPrice = Math.max(...allPrices);
export const yDomain = padDomain(minPrice, maxPrice, 0.1);

export function toExportRows(): ExportRow[] {
  return kagiSegments.map((s, i) => ({
    Segment: i + 1,
    Column: s.x,
    'Price Start': s.y1,
    'Price End': s.y2,
    Type: s.type,
    Direction: s.y2 >= s.y1 ? 'Up' : 'Down',
  }));
}

export function fromExportRows(rows: ExportRow[]): KagiSegment[] {
  if (!rows.length) return [];
  const colKey = findNumericColumn(rows, ['column', 'col', 'x', 'index']) ?? Object.keys(rows[0])[1];
  const y1Key = findNumericColumn(rows, ['start', 'price start', 'y1', 'open']) ?? Object.keys(rows[0])[2];
  const y2Key = findColumn(rows, ['end', 'price end', 'y2', 'close'], (v) => typeof v === 'number') ?? Object.keys(rows[0])[3];
  const typeKey = findColumn(rows, ['type', 'direction', 'yang', 'yin'], (v) => typeof v === 'string') ?? Object.keys(rows[0])[4];
  return rows.map((row): KagiSegment => ({
    x: Number(row[colKey!] ?? 0) || 0,
    y1: Number(row[y1Key!] ?? 0) || 0,
    y2: Number(row[y2Key!] ?? 0) || 0,
    type: (String(row[typeKey!] ?? 'yang') as 'yang' | 'yin'),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : kagiSegments;
  const allPrices = data.flatMap((s) => [s.y1, s.y2]);
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  return {
    kagiSegments: data,
    xDomain: [0, Math.max(...data.map(getX))] as [number, number],
    yDomain: padDomain(minPrice, maxPrice, 0.1),
  };
}
