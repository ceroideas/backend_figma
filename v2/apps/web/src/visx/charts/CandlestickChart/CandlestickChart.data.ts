import type { ExportRow } from '@core/types';
import { padDomain } from '@core/utils/domainPad';
import { findStringColumn, findColumn } from '@core/data';

export interface CandlestickDatum {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export const candlestickData: CandlestickDatum[] = [
  { date: '2025-01-02', open: 152.30, high: 156.80, low: 151.50, close: 155.20, volume: 28500000 },
  { date: '2025-01-03', open: 155.50, high: 158.90, low: 154.20, close: 157.40, volume: 32100000 },
  { date: '2025-01-06', open: 157.20, high: 160.50, low: 156.80, close: 159.30, volume: 29800000 },
  { date: '2025-01-07', open: 159.80, high: 162.40, low: 158.90, close: 161.10, volume: 31200000 },
  { date: '2025-01-08', open: 161.00, high: 163.70, low: 159.50, close: 160.20, volume: 27900000 },
  { date: '2025-01-09', open: 160.50, high: 161.80, low: 157.30, close: 158.60, volume: 26400000 },
  { date: '2025-01-10', open: 158.40, high: 159.90, low: 155.70, close: 156.80, volume: 30100000 },
  { date: '2025-01-13', open: 157.10, high: 160.30, low: 156.40, close: 159.50, volume: 28700000 },
  { date: '2025-01-14', open: 159.70, high: 164.20, low: 159.10, close: 162.80, volume: 35600000 },
  { date: '2025-01-15', open: 163.00, high: 166.50, low: 162.30, close: 165.40, volume: 33800000 },
  { date: '2025-01-16', open: 165.20, high: 168.70, low: 164.50, close: 167.90, volume: 37200000 },
  { date: '2025-01-17', open: 168.10, high: 170.80, low: 166.90, close: 169.50, volume: 34500000 },
  { date: '2025-01-20', open: 169.30, high: 171.20, low: 167.40, close: 168.10, volume: 29300000 },
  { date: '2025-01-21', open: 168.50, high: 170.90, low: 166.20, close: 167.30, volume: 28100000 },
  { date: '2025-01-22', open: 167.00, high: 168.40, low: 163.80, close: 165.20, volume: 31900000 },
  { date: '2025-01-23', open: 165.50, high: 167.20, low: 162.90, close: 164.10, volume: 30500000 },
  { date: '2025-01-24', open: 164.30, high: 166.80, low: 162.50, close: 165.70, volume: 27800000 },
  { date: '2025-01-27', open: 166.00, high: 169.40, low: 165.30, close: 168.20, volume: 32400000 },
  { date: '2025-01-28', open: 168.50, high: 172.10, low: 167.80, close: 170.90, volume: 34700000 },
  { date: '2025-01-29', open: 171.20, high: 174.60, low: 170.40, close: 173.50, volume: 36100000 },
  { date: '2025-01-30', open: 173.80, high: 176.20, low: 172.90, close: 174.30, volume: 33900000 },
  { date: '2025-01-31', open: 174.10, high: 177.50, low: 173.20, close: 176.80, volume: 38500000 },
  { date: '2025-02-03', open: 177.00, high: 179.80, low: 175.60, close: 178.40, volume: 35800000 },
  { date: '2025-02-04', open: 178.20, high: 180.90, low: 176.50, close: 177.60, volume: 32600000 },
  { date: '2025-02-05', open: 177.30, high: 178.70, low: 174.20, close: 175.80, volume: 31200000 },
  { date: '2025-02-06', open: 176.10, high: 178.50, low: 173.90, close: 177.20, volume: 29700000 },
  { date: '2025-02-07', open: 177.50, high: 180.20, low: 176.30, close: 179.10, volume: 33400000 },
  { date: '2025-02-10', open: 179.40, high: 182.30, low: 178.70, close: 180.90, volume: 34900000 },
  { date: '2025-02-11', open: 180.70, high: 183.40, low: 179.20, close: 181.50, volume: 36200000 },
  { date: '2025-02-12', open: 181.30, high: 184.10, low: 180.50, close: 182.80, volume: 35100000 },
];

export const getDate = (d: CandlestickDatum) => d.date;
export const getOpen = (d: CandlestickDatum) => d.open;
export const getHigh = (d: CandlestickDatum) => d.high;
export const getLow = (d: CandlestickDatum) => d.low;
export const getClose = (d: CandlestickDatum) => d.close;
export const getVolume = (d: CandlestickDatum) => d.volume;

export const xDomain = candlestickData.map(getDate);

const allPrices = candlestickData.flatMap((d) => [d.low, d.high]);
const minPrice = Math.min(...allPrices);
const maxPrice = Math.max(...allPrices);
export const yDomain = padDomain(minPrice, maxPrice, 0.1);

const maxVolume = Math.max(...candlestickData.map(getVolume));
export const volumeDomain = [0, maxVolume];

export function toExportRows(): ExportRow[] {
  return candlestickData.map((d) => ({
    Date: d.date,
    Open: d.open,
    High: d.high,
    Low: d.low,
    Close: d.close,
    Volume: d.volume,
  }));
}

export function fromExportRows(rows: ExportRow[]): CandlestickDatum[] {
  if (!rows.length) return [];
  const dateKey = findStringColumn(rows, ['date', 'time', 'period', 'day']);
  const openKey = findColumn(rows, ['open'], v => typeof v === 'number');
  const highKey = findColumn(rows, ['high'], v => typeof v === 'number');
  const lowKey = findColumn(rows, ['low'], v => typeof v === 'number');
  const closeKey = findColumn(rows, ['close'], v => typeof v === 'number');
  const volKey = findColumn(rows, ['volume', 'vol'], v => typeof v === 'number');
  if (!dateKey || !openKey || !highKey || !lowKey || !closeKey) return [];
  return rows.map(row => ({
    date: String(row[dateKey] ?? ''),
    open: Number(row[openKey] ?? 0),
    high: Number(row[highKey] ?? 0),
    low: Number(row[lowKey] ?? 0),
    close: Number(row[closeKey] ?? 0),
    volume: volKey ? Number(row[volKey] ?? 0) : 0,
  } as CandlestickDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : candlestickData;
  const allPrices = data.flatMap((d) => [d.low, d.high]);
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  const maxVolume = Math.max(...data.map(getVolume));
  return {
    candlestickData: data,
    xDomain: data.map(getDate),
    yDomain: padDomain(minPrice, maxPrice, 0.1),
    volumeDomain: [0, maxVolume],
  };
}
