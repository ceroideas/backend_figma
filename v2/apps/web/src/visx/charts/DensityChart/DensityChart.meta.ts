import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DensityChart.data';

export const meta: ChartMeta = {
  id: 'density',
  category: 'density-plot',
  comparison: ['frequency'],
  title: 'Test Score Distribution',
  subtitle: 'Kernel density estimation showing smooth distribution curve',
  componentName: 'DensityChart',
  getData: toExportRows,
  order: 95,
  tamboDescription: 'Kernel density estimation chart showing a smooth distribution curve computed from raw data using a Gaussian kernel',
  recommendation: { intents: ['distribution'], shapes: ['distribution'], minItems: 10, maxItems: 1000, complexity: 2, renderAs: 'area' },
};
