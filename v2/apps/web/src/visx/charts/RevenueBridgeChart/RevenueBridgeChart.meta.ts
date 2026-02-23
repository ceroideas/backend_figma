import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RevenueBridgeChart.data';

export const meta: ChartMeta = {
  id: 'revenuebridge',
  category: 'bar-chart',
  comparison: ['component'],
  title: 'Revenue Bridge Analysis',
  subtitle: 'Decomposition of revenue change by price, volume and mix effects',
  componentName: 'RevenueBridgeChart',
  getData: toExportRows,
  order: 210,
  tags: ['finance', 'corporate'],
  recommendation: {
    intents: ['composition', 'deviation'],
    shapes: ['categorical'],
    minItems: 3,
    maxItems: 15,
    complexity: 2,
    renderAs: 'waterfall',
  },
};
