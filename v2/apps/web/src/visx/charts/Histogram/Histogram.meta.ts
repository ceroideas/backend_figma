import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './Histogram.data';

export const meta: ChartMeta = {
  id: 'histogram',
  category: 'histogram',
  comparison: ['frequency'],
  title: 'Response Time Distribution',
  subtitle: 'Histogram showing frequency distribution of API response times',
  componentName: 'Histogram',
  getData: toExportRows,
  order: 62,
  tamboDescription: 'Visualizes the frequency distribution of continuous numeric data by grouping values into bins. Shows how often values fall within each range, with optional mean and median reference lines. Ideal for understanding data spread, skewness, and identifying outliers in measurements like response times, scores, or durations.',
  recommendation: { intents: ['distribution'], shapes: ['distribution'], minItems: 10, maxItems: 1000, complexity: 1, renderAs: 'histogram' },
};
