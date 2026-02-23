import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ButterflyChart.data';

export const meta: ChartMeta = {
  id: 'butterfly',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'Population Pyramid',
  subtitle: 'Back-to-back horizontal bars comparing male and female populations by age group',
  componentName: 'ButterflyChart',
  getData: toExportRows,
  order: 93,
  tamboDescription: 'Butterfly / population pyramid chart with mirrored horizontal bars for two-group comparison',
  recommendation: {
    intents: ['compare', 'deviation'],
    shapes: ['categorical', 'multi-series'],
    minItems: 3,
    maxItems: 15,
    complexity: 2,
    renderAs: 'horizontalbar',
  },
};
