import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BurndownChart.data';

export const meta: ChartMeta = {
  id: 'burndown',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Sprint Burndown',
  subtitle: 'Remaining work vs ideal trajectory over sprint duration',
  componentName: 'BurndownChart',
  getData: toExportRows,
  order: 170,
  reviewed: false,
  tamboDescription: 'Sprint burndown chart tracking remaining effort against an ideal linear trajectory',
  recommendation: {
    intents: ['trend', 'progress'],
    shapes: ['timeseries'],
    minItems: 5,
    maxItems: 30,
    complexity: 1,
    renderAs: 'line',
  },
};
