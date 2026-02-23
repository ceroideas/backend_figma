import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './KagiChart.data';

export const meta: ChartMeta = {
  id: 'kagi',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Trend Reversals',
  subtitle: 'Kagi chart showing price direction changes with yang/yin lines',
  componentName: 'KagiChart',
  getData: toExportRows,
  order: 72,
  recommendation: { intents: ['trend'], shapes: ['timeseries'], minItems: 10, maxItems: 200, complexity: 4, renderAs: 'line' },
  tamboDescription: 'Visualizes price trend reversals using the Japanese Kagi charting technique. Thick yang (bullish) lines indicate upward momentum while thin yin (bearish) lines show downtrends, changing only when price reverses by a set threshold. Works with sequential price data (e.g. daily closing prices). Ideal for filtering out market noise and identifying significant trend changes in financial time-series data.',
};
