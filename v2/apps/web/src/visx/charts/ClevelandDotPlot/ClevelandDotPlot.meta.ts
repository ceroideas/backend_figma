import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ClevelandDotPlot.data';

export const meta: ChartMeta = {
  id: 'cleveland',
  category: 'dot-plot',
  comparison: ['item'],
  title: 'Quality of Life Index',
  subtitle: 'Cleveland dot plot ranking countries by quality of life score',
  componentName: 'ClevelandDotPlot',
  getData: toExportRows,
  order: 95,
  tamboDescription: 'Cleveland dot plot with horizontal baseline lines and endpoint dots for ranked comparisons',
  recommendation: {
    intents: ['ranking', 'compare'],
    shapes: ['categorical', 'ranking'],
    minItems: 3,
    maxItems: 25,
    complexity: 1,
    renderAs: 'lollipop',
  },
};
