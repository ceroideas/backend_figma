import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './AreaChart.data';

export const meta: ChartMeta = {
  id: 'area',
  category: 'area-chart',
  comparison: ['time-series'],
  title: 'Monthly Revenue',
  subtitle: 'Gradient area chart with clip-path reveal animation',
  componentName: 'AreaChart',
  getData: toExportRows,
  order: 3,
  reviewed: true,
  tamboDescription: 'Gradient area chart for time series revenue data with clip-path reveal animation',
  recommendation: {
    intents: ['trend'],
    shapes: ['timeseries'],
    minItems: 3,
    maxItems: 50,
    complexity: 1,
    renderAs: 'area',
  },
};
