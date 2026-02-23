import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SparklineGrid.data';

export const meta: ChartMeta = {
  id: 'sparkline',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'KPI Trends',
  subtitle: 'Sparkline grid showing 6 key metrics at a glance',
  componentName: 'SparklineGrid',
  getData: toExportRows,
  order: 25,
  tamboDescription: 'Displays multiple KPI metrics as a grid of miniature sparkline charts, each showing trend direction and current value. Ideal for executive dashboards comparing several time-series indicators at a glance.',
  recommendation: {
    intents: ['trend', 'compare'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 5,
    maxItems: 100,
    complexity: 2,
    renderAs: 'line',
  },
};
