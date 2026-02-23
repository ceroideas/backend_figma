import type { ExportRow } from '@core/types';

export interface RenkoBrick {
  col: number;
  row: number;
  direction: 'up' | 'down';
  price: number;
}

const BRICK_SIZE = 2;

// ~40 daily closing prices simulating stock movement starting at $100
const closingPrices: number[] = [
  100, 101.5, 103.2, 102.8, 104.5, 106.1, 105.3, 107.8, 109.2, 108.0,
  106.5, 104.8, 102.5, 105.0, 107.4, 109.8, 111.2, 113.4, 110.9, 108.3,
  111.5, 113.7, 115.9, 114.2, 112.1, 110.0, 108.5, 111.8, 114.1, 116.3,
  118.5, 117.1, 114.8, 112.6, 115.9, 118.2, 120.5, 122.8, 119.7, 122.5,
];

// Pre-compute Renko bricks from closing prices
function computeBricks(prices: number[], brickSize: number): RenkoBrick[] {
  const bricks: RenkoBrick[] = [];
  if (prices.length === 0) return bricks;

  let lastBrickPrice = Math.floor(prices[0] / brickSize) * brickSize;
  let col = 0;
  let row = lastBrickPrice / brickSize;

  for (let i = 1; i < prices.length; i++) {
    const price = prices[i];
    const diff = price - lastBrickPrice;

    if (diff >= brickSize) {
      // Add up bricks
      const numBricks = Math.floor(diff / brickSize);
      for (let b = 0; b < numBricks; b++) {
        row += 1;
        lastBrickPrice += brickSize;
        bricks.push({ col, row, direction: 'up', price: lastBrickPrice });
        col += 1;
      }
    } else if (diff <= -brickSize) {
      // Add down bricks
      const numBricks = Math.floor(Math.abs(diff) / brickSize);
      for (let b = 0; b < numBricks; b++) {
        lastBrickPrice -= brickSize;
        bricks.push({ col, row, direction: 'down', price: lastBrickPrice });
        row -= 1;
        col += 1;
      }
    }
  }

  return bricks;
}

export const renkoBricks: RenkoBrick[] = computeBricks(closingPrices, BRICK_SIZE);

export const getCol = (d: RenkoBrick) => d.col;
export const getRow = (d: RenkoBrick) => d.row;
export const getDirection = (d: RenkoBrick) => d.direction;
export const getPrice = (d: RenkoBrick) => d.price;

export const colDomain = [0, Math.max(...renkoBricks.map(getCol)) + 1];
const allRows = renkoBricks.map(getRow);
export const rowDomain = [Math.min(...allRows) - 1, Math.max(...allRows) + 1];

export const BRICK_SIZE_VALUE = BRICK_SIZE;

export function toExportRows(): ExportRow[] {
  return renkoBricks.map((d, i) => ({
    Brick: i + 1,
    Column: d.col,
    Price: d.price,
    Direction: d.direction,
  }));
}

export function fromExportRows(rows: ExportRow[]): RenkoBrick[] {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  return rows.map(row => ({
    col: Number(row[keys[0] ?? ''] ?? 0) || 0,
    row: Number(row[keys[1] ?? ''] ?? 0) || 0,
    direction: '' as any,
    price: Number(row[keys[3] ?? ''] ?? 0) || 0,
  } as RenkoBrick));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : renkoBricks;
  const allRows = data.map(getRow);
  return {
    renkoBricks: data,
    colDomain: [0, Math.max(...data.map(getCol)) + 1],
    rowDomain: [Math.min(...allRows) - 1, Math.max(...allRows) + 1],
  };
}
