import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RollingReturnsChart.data';

export const meta: ChartMeta = {
  id: 'rollingreturns',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Rolling Returns Analysis',
  subtitle: '1-year, 3-year and 5-year rolling annualized returns',
  componentName: 'RollingReturnsChart',
  getData: toExportRows,
  order: 205,
  tags: ['finance', 'portfolio'],
  recommendation: {
    intents: ['trend', 'compare'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 12,
    maxItems: 200,
    complexity: 2,
    renderAs: 'line',
  },
};
