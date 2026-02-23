import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RadialLineChart.data';

export const meta: ChartMeta = {
  id: 'radialline',
  category: 'radar-chart',
  comparison: ['time-series'],
  title: 'Seasonal Temperature',
  subtitle: 'Radial line chart wrapping monthly temperatures on a circular axis',
  componentName: 'RadialLineChart',
  getData: toExportRows,
  order: 44,
  recommendation: {
    intents: ['trend'],
    shapes: ['timeseries'],
    minItems: 6,
    maxItems: 50,
    complexity: 3,
    renderAs: 'line',
  },
};
