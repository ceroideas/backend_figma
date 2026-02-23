import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, numericColumns } from '@core/data';

export interface PnFDatum {
  col: number;
  type: 'X' | 'O';
  low: number;
  high: number;
  boxes: number[];
}

// ~60 daily closing prices for a stock ($40-$60 range)
const dailyPrices: number[] = [
  42.50, 43.20, 44.10, 45.30, 46.00, 46.80, 47.50, 48.20, 49.00, 49.80,
  50.50, 51.20, 50.40, 49.60, 48.30, 47.10, 46.50, 45.80, 44.90, 44.20,
  43.50, 44.30, 45.10, 46.40, 47.60, 48.80, 49.50, 50.20, 51.00, 52.30,
  53.10, 54.00, 54.80, 55.60, 55.00, 54.10, 53.20, 52.00, 51.10, 50.30,
  49.50, 48.70, 49.40, 50.20, 51.50, 52.80, 53.60, 54.40, 55.20, 56.10,
  57.00, 57.80, 58.50, 57.60, 56.40, 55.20, 54.00, 53.10, 54.30, 55.80,
];

const BOX_SIZE = 1;
const REVERSAL = 3;

function computePnFColumns(prices: number[]): PnFDatum[] {
  if (prices.length === 0) return [];

  const columns: PnFDatum[] = [];

  // Start with the first price, rounded down to nearest box
  let currentBox = Math.floor(prices[0] / BOX_SIZE) * BOX_SIZE;
  let direction: 'X' | 'O' | null = null;
  let colHigh = currentBox;
  let colLow = currentBox;
  let colIndex = 0;

  for (let i = 1; i < prices.length; i++) {
    const price = prices[i];
    const priceBox = Math.floor(price / BOX_SIZE) * BOX_SIZE;

    if (direction === null) {
      // Determine initial direction
      if (priceBox >= currentBox + BOX_SIZE) {
        direction = 'X';
        colHigh = priceBox;
        colLow = currentBox;
      } else if (priceBox <= currentBox - BOX_SIZE) {
        direction = 'O';
        colHigh = currentBox;
        colLow = priceBox;
      }
      continue;
    }

    if (direction === 'X') {
      if (priceBox > colHigh) {
        // Continue upward
        colHigh = priceBox;
      } else if (priceBox <= colHigh - REVERSAL * BOX_SIZE) {
        // Reversal: save current X column and start O column
        const boxes: number[] = [];
        for (let b = colLow; b <= colHigh; b += BOX_SIZE) boxes.push(b);
        columns.push({ col: colIndex, type: 'X', low: colLow, high: colHigh, boxes });
        colIndex++;
        direction = 'O';
        colHigh = colHigh - BOX_SIZE; // O column starts one box below X top
        colLow = priceBox;
      }
    } else {
      if (priceBox < colLow) {
        // Continue downward
        colLow = priceBox;
      } else if (priceBox >= colLow + REVERSAL * BOX_SIZE) {
        // Reversal: save current O column and start X column
        const boxes: number[] = [];
        for (let b = colLow; b <= colHigh; b += BOX_SIZE) boxes.push(b);
        columns.push({ col: colIndex, type: 'O', low: colLow, high: colHigh, boxes });
        colIndex++;
        direction = 'X';
        colLow = colLow + BOX_SIZE; // X column starts one box above O bottom
        colHigh = priceBox;
      }
    }
  }

  // Push the last column
  if (direction !== null) {
    const boxes: number[] = [];
    for (let b = colLow; b <= colHigh; b += BOX_SIZE) boxes.push(b);
    columns.push({ col: colIndex, type: direction, low: colLow, high: colHigh, boxes });
  }

  return columns;
}

export const pnfData: PnFDatum[] = computePnFColumns(dailyPrices);

export const BOX_SIZE_VALUE = BOX_SIZE;

export const getCol = (d: PnFDatum) => d.col;
export const getType = (d: PnFDatum) => d.type;
export const getLow = (d: PnFDatum) => d.low;
export const getHigh = (d: PnFDatum) => d.high;

// Compute price domain across all columns
const allLows = pnfData.map((c) => c.low);
const allHighs = pnfData.map((c) => c.high);
export const priceMin = Math.min(...allLows);
export const priceMax = Math.max(...allHighs);

// All price levels for the grid
export const priceLevels: number[] = [];
for (let p = priceMin; p <= priceMax; p += BOX_SIZE) {
  priceLevels.push(p);
}

export function toExportRows(): ExportRow[] {
  return pnfData.map((c) => ({
    Column: c.col + 1,
    Type: c.type,
    Low: c.low,
    High: c.high,
    Boxes: c.boxes.length,
  }));
}

export function fromExportRows(rows: ExportRow[]): PnFDatum[] {
  if (!rows.length) return [];
  const strCol = findStringColumn(rows, ['type', 'direction', 'signal']);
  const numCols = numericColumns(rows);
  const colCol = findNumericColumn(rows, ['column', 'col', 'index']);
  const lowCol = findNumericColumn(rows, ['low', 'min', 'bottom']);
  const highCol = findNumericColumn(rows, ['high', 'max', 'top']);
  return rows.map((row, i) => ({
    col: colCol ? Number(row[colCol] ?? i) : i,
    type: (strCol ? String(row[strCol] ?? 'X') : 'X') as 'X' | 'O',
    low: lowCol ? Number(row[lowCol] ?? 0) : (numCols[0] ? Number(row[numCols[0]] ?? 0) : 0),
    high: highCol ? Number(row[highCol] ?? 0) : (numCols[1] ? Number(row[numCols[1]] ?? 0) : 0),
    boxes: [],
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : pnfData;
  const lows = data.map((c) => c.low);
  const highs = data.map((c) => c.high);
  return {
    pnfColumns: data,
    priceMin: Math.min(...lows),
    priceMax: Math.max(...highs),
  };
}
