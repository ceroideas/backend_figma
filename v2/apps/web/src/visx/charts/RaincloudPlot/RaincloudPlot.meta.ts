import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RaincloudPlot.data';

export const meta: ChartMeta = {
  id: 'raincloud',
  category: 'density-plot',
  comparison: ['frequency'],
  title: 'Treatment Distributions',
  subtitle: 'Raincloud plot combining density, box plot, and individual data points',
  componentName: 'RaincloudPlot',
  getData: toExportRows,
  order: 93,
  tamboDescription: 'Raincloud plot combining half-violin density shape, box plot summary, and jittered strip dots for distribution comparison',
  recommendation: {
    intents: ['distribution', 'compare'],
    shapes: ['distribution', 'multi-series'],
    minItems: 10,
    maxItems: 200,
    complexity: 3,
    renderAs: 'histogram',
  },
};
