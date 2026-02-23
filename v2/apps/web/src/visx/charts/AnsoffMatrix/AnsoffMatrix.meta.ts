import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './AnsoffMatrix.data';

export const meta: ChartMeta = {
  id: 'ansoffmatrix',
  category: 'heatmap',
  comparison: ['framework'],
  title: 'Growth Strategy',
  subtitle: 'Ansoff matrix mapping market vs product strategies with risk levels',
  componentName: 'AnsoffMatrix',
  tamboDescription: 'Displays the Ansoff Growth Strategy Matrix as a 2×2 grid mapping existing vs new products against existing vs new markets, with color-coded risk levels for each quadrant (Market Penetration, Product Development, Market Development, Diversification). Ideal for strategic planning and growth opportunity analysis.',
  getData: toExportRows,
  order: 81,
  recommendation: {
    intents: ['compare', 'composition'],
    shapes: ['categorical', 'matrix'],
    minItems: 4,
    maxItems: 8,
    complexity: 3,
    renderAs: 'treemap',
  },
};
