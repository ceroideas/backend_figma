import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ReturnDistributionChart.data';

export const meta: ChartMeta = {
  id: 'returndist',
  category: 'histogram',
  comparison: ['frequency'],
  title: 'Return Distribution',
  subtitle: 'Monthly return histogram with normal overlay and risk metrics',
  componentName: 'ReturnDistributionChart',
  getData: toExportRows,
  order: 209,
  tags: ['finance', 'portfolio'],
  recommendation: {
    intents: ['distribution'],
    shapes: ['distribution'],
    minItems: 20,
    maxItems: 500,
    complexity: 2,
    renderAs: 'histogram',
  },
};
