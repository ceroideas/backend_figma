import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BurnupChart.data';

export const meta: ChartMeta = {
  id: 'burnup',
  category: 'area-chart',
  comparison: ['time-series'],
  title: 'Sprint Burnup',
  subtitle: 'Completed work accumulating toward scope with scope-change visibility',
  componentName: 'BurnupChart',
  getData: toExportRows,
  order: 171,
  reviewed: false,
  tamboDescription: 'Sprint burnup chart showing cumulative completed work rising toward a total scope line',
  recommendation: {
    intents: ['trend', 'progress'],
    shapes: ['timeseries'],
    minItems: 5,
    maxItems: 30,
    complexity: 2,
    renderAs: 'area',
  },
};
