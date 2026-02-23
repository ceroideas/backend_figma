import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SpiralChart.data';

export const meta: ChartMeta = {
  id: 'spiral',
  category: 'spiral-chart',
  comparison: ['time-series'],
  title: 'Traffic Spiral',
  subtitle: 'Spiral chart showing 3 years of monthly web traffic on a spiral path',
  componentName: 'SpiralChart',
  getData: toExportRows,
  order: 58,
  tamboDescription: 'Visualizes cyclical time-series data as a spiral path where each revolution represents one year. Color and stroke width encode magnitude, making seasonal patterns and year-over-year growth immediately visible. Ideal for monthly metrics like web traffic, sales, or temperature over multiple years.',
  recommendation: {
    intents: ['trend'],
    shapes: ['timeseries'],
    minItems: 12,
    maxItems: 200,
    complexity: 4,
    renderAs: 'line',
  },
};
