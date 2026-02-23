import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './StepLineChart.data';

export const meta: ChartMeta = {
  id: 'stepline',
  category: 'step-chart',
  comparison: ['time-series'],
  title: 'Pricing Tier Changes',
  subtitle: 'Step function line chart showing discrete state transitions over time',
  componentName: 'StepLineChart',
  getData: toExportRows,
  order: 92,
  tamboDescription: 'Step line chart for visualising discrete state changes such as pricing tiers or version counts',
  recommendation: {
    intents: ['trend'],
    shapes: ['timeseries'],
    minItems: 3,
    maxItems: 100,
    complexity: 1,
    renderAs: 'line',
  },
};
