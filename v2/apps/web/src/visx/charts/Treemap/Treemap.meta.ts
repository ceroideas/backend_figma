import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './Treemap.data';

export const meta: ChartMeta = {
  id: 'treemap',
  category: 'treemap',
  comparison: ['component'],
  title: 'Tech Stack Popularity',
  subtitle: 'Treemap with blocks scaling from center',
  componentName: 'Treemap',
  getData: toExportRows,
  order: 9,
  tamboDescription: 'Hierarchical treemap of tech stack popularity with blocks scaling from center',
  recommendation: {
    intents: ['composition', 'compare'],
    shapes: ['categorical', 'hierarchical'],
    minItems: 3,
    maxItems: 50,
    complexity: 2,
    renderAs: 'treemap',
  },
};
