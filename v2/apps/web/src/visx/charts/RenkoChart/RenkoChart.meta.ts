import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RenkoChart.data';

export const meta: ChartMeta = {
  id: 'renko',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Price Momentum',
  subtitle: 'Renko chart showing directional price movement filtered of noise',
  componentName: 'RenkoChart',
  getData: toExportRows,
  order: 71,
  recommendation: {
    intents: ['trend'],
    shapes: ['timeseries'],
    minItems: 10,
    maxItems: 200,
    complexity: 4,
    renderAs: 'bar',
  },
};
