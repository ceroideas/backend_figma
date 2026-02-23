import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './PerceptualMap.data';

export const meta: ChartMeta = {
  id: 'perceptualmap',
  category: 'scatter-plot',
  comparison: ['framework'],
  title: 'Market Positioning',
  subtitle: 'Perceptual map showing brand positioning on two strategic dimensions',
  componentName: 'PerceptualMap',
  tamboDescription: 'Plots items (brands, products, competitors) on two strategic dimensions using a crosshair map, ideal for market positioning analysis and competitive landscape visualization',
  getData: toExportRows,
  order: 87,
  recommendation: {
    intents: ['relationship', 'compare'],
    shapes: ['xy', 'categorical'],
    minItems: 2,
    maxItems: 20,
    complexity: 2,
    renderAs: 'scatter',
  },
};
