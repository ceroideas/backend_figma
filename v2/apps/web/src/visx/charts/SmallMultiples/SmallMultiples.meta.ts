import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SmallMultiples.data';

export const meta: ChartMeta = {
  id: 'smallmultiples',
  category: 'small-multiples',
  comparison: ['item', 'time-series'],
  title: 'Category Trends',
  subtitle: 'Small multiples showing 9 product category trends on shared scales',
  componentName: 'SmallMultiples',
  getData: toExportRows,
  order: 67,
  tamboDescription: 'Displays a grid of small line charts (one per category) on shared axes, enabling side-by-side comparison of trends across multiple categories over time. Ideal for spotting category-specific patterns like seasonality, growth, or decline across a common time period.',
  recommendation: {
    intents: ['compare', 'trend'],
    shapes: ['multi-series', 'timeseries'],
    minItems: 4,
    maxItems: 100,
    complexity: 3,
    renderAs: 'line',
  },
};
