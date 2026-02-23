import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './PackChart.data';

export const meta: ChartMeta = {
  id: 'pack',
  category: 'packed-bubble-chart',
  comparison: ['component'],
  title: 'Technology Ecosystem',
  subtitle: 'Circle packing chart showing tech adoption by category',
  componentName: 'PackChart',
  getData: toExportRows,
  tamboDescription: 'Circle packing chart that visualizes hierarchical data as nested circles, where leaf circle sizes represent values and grouping circles show category boundaries. Ideal for showing proportional sizes within categories, such as technology adoption across ecosystems or budget allocation across departments.',
  order: 29,
  recommendation: {
    intents: ['composition', 'compare'],
    shapes: ['categorical', 'hierarchical'],
    minItems: 3,
    maxItems: 50,
    complexity: 2,
    renderAs: 'treemap',
  },
};
