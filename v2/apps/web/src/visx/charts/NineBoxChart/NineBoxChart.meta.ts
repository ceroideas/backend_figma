import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './NineBoxChart.data';

export const meta: ChartMeta = {
  id: 'ninebox',
  category: 'heatmap',
  comparison: ['framework'],
  title: 'Talent Assessment',
  subtitle: 'McKinsey 9-box grid mapping performance vs potential',
  componentName: 'NineBoxChart',
  getData: toExportRows,
  tamboDescription: 'Visualizes talent assessment on a McKinsey 9-box grid mapping employee performance (x-axis) against potential (y-axis) across nine labeled zones. Sized bubbles represent headcount. Ideal for HR talent reviews, succession planning, and workforce segmentation.',
  tags: ['strategy', 'consulting'],
  order: 215,
  recommendation: {
    intents: ['compare', 'relationship'],
    shapes: ['xy', 'categorical'],
    minItems: 3,
    maxItems: 20,
    complexity: 3,
    renderAs: 'scatter',
  },
};
