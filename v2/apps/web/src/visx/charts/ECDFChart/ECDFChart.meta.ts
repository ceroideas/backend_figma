import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ECDFChart.data';

export const meta: ChartMeta = {
  id: 'ecdf',
  category: 'line-chart',
  comparison: ['frequency'],
  title: 'Response Time Distribution',
  subtitle: 'Empirical cumulative distribution function (ECDF) step chart',
  componentName: 'ECDFChart',
  getData: toExportRows,
  order: 94,
  tamboDescription: 'Empirical CDF step function chart showing the cumulative proportion of observations below each value',
  recommendation: { intents: ['distribution'], shapes: ['distribution'], minItems: 10, maxItems: 500, complexity: 2, renderAs: 'line' },
};
