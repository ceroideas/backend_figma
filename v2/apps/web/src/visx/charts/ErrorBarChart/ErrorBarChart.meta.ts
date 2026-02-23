import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ErrorBarChart.data';

export const meta: ChartMeta = {
  id: 'errorbar',
  category: 'bar-chart',
  comparison: ['item', 'frequency'],
  title: 'A/B Test Results',
  subtitle: 'Error bar chart showing feature lift with 95% confidence intervals',
  componentName: 'ErrorBarChart',
  getData: toExportRows,
  order: 69,
  recommendation: { intents: ['compare', 'distribution'], shapes: ['categorical', 'range'], minItems: 2, maxItems: 15, complexity: 2, renderAs: 'bar' },
  tamboDescription: 'Displays categorical data with mean values as bars and confidence intervals as whiskers, ideal for visualizing A/B test results and showing statistical significance of experiments',
};
