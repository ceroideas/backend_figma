import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DrawdownChart.data';

export const meta: ChartMeta = {
  id: 'drawdown',
  category: 'area-chart',
  comparison: ['time-series'],
  title: 'Maximum Drawdown',
  subtitle: 'Peak-to-trough percentage decline over time',
  componentName: 'DrawdownChart',
  getData: toExportRows,
  order: 204,
  tags: ['finance'],
  tamboDescription: 'Visualizes peak-to-trough percentage decline of a portfolio or asset over time, highlighting the maximum drawdown period and depth. Ideal for financial risk analysis showing how far an investment fell from its peak before recovering.',
  recommendation: { intents: ['trend', 'deviation'], shapes: ['timeseries'], minItems: 10, maxItems: 500, complexity: 2, renderAs: 'area' },
};
