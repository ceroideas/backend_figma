import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './WaffleChart.data';

export const meta: ChartMeta = {
  id: 'waffle',
  category: 'square-pie-chart',
  comparison: ['component'],
  title: 'Product Mix',
  subtitle: 'Waffle chart showing percentage breakdown as a 10×10 grid',
  componentName: 'WaffleChart',
  tamboDescription: 'Displays proportional composition as a 10×10 grid of colored cells, where each cell represents 1% of the total. Ideal for showing part-to-whole relationships with discrete, countable units — makes percentage breakdowns more intuitive than pie charts.',
  getData: toExportRows,
  order: 42,
  recommendation: {
    intents: ['composition'],
    shapes: ['proportions'],
    minItems: 2,
    maxItems: 10,
    complexity: 2,
    renderAs: 'donut',
  },
};
