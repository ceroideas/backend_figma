import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './VelocityChart.data';

export const meta: ChartMeta = {
  id: 'velocity',
  category: 'bar-chart',
  comparison: ['item', 'time-series'],
  title: 'Sprint Velocity',
  subtitle: 'Story points delivered per sprint with rolling average trend',
  componentName: 'VelocityChart',
  getData: toExportRows,
  order: 172,
  reviewed: false,
  tamboDescription: 'Sprint velocity chart displaying completed vs committed story points per sprint with rolling average overlay',
  recommendation: {
    intents: ['compare', 'trend'],
    shapes: ['categorical', 'timeseries'],
    minItems: 4,
    maxItems: 20,
    complexity: 2,
    renderAs: 'bar',
  },
};
