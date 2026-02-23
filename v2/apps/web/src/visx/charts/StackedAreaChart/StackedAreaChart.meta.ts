import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './StackedAreaChart.data';

export const meta: ChartMeta = {
  id: 'stackedarea',
  category: 'stacked-area-chart',
  comparison: ['time-series', 'component'],
  title: 'Traffic Sources',
  subtitle: 'Stacked area chart showing website traffic composition over time',
  componentName: 'StackedAreaChart',
  getData: toExportRows,
  order: 15,
  recommendation: {
    intents: ['trend', 'composition'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 3,
    maxItems: 30,
    complexity: 2,
    renderAs: 'area',
  },
  tamboDescription:
    'Visualizes how multiple series contribute to a total over time, with areas stacked on top of each other. Ideal for showing compositional trends — e.g. traffic sources, revenue streams, or resource allocation — where both individual series growth and overall total matter.',
};
