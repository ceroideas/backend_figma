import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './LineChart.data';

export const meta: ChartMeta = {
  id: 'line',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Revenue, Costs & Profit',
  subtitle: 'Multi-series line chart with path-drawing animation',
  componentName: 'LineChart',
  getData: toExportRows,
  order: 6,
  reviewed: true,
  tamboDescription: 'Multi-series line chart showing revenue, costs, and profit with path-drawing animation',
  recommendation: { intents: ['trend'], shapes: ['timeseries', 'multi-series'], minItems: 3, maxItems: 100, complexity: 1, renderAs: 'line' },
};
