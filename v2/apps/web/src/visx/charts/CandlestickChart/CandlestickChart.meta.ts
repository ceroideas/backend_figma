import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CandlestickChart.data';
import { resolver } from './CandlestickChart.resolver';

export const meta: ChartMeta = {
  id: 'candlestick',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Stock Price',
  subtitle: 'Candlestick chart showing 30 days of OHLC trading data',
  componentName: 'CandlestickChart',
  getData: toExportRows,
  order: 30,
  tamboDescription: 'Displays financial OHLC (open, high, low, close) price data as candlestick bars with wicks, alongside volume bars. Each candle encodes the opening price, closing price, and high-low range for a trading period, colored green for bullish (close > open) and red for bearish days. Ideal for analyzing stock price movements, trading patterns, and volatility over time.',
  recommendation: {
    intents: ['trend', 'distribution'],
    shapes: ['timeseries', 'range'],
    minItems: 5,
    maxItems: 100,
    complexity: 3,
    renderAs: 'bar',
  },
  resolver,
};
