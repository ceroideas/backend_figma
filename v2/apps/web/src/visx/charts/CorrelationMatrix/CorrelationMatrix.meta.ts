import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CorrelationMatrix.data';

export const meta: ChartMeta = {
  id: 'correlation',
  category: 'heatmap',
  comparison: ['correlation'],
  title: 'Metric Correlations',
  subtitle: 'Correlation matrix showing pairwise relationships between KPIs',
  componentName: 'CorrelationMatrix',
  tamboDescription: 'Visualizes pairwise correlation coefficients between multiple variables as a grid of sized/colored circles, ideal for spotting strong positive or negative relationships across KPIs and metrics',
  getData: toExportRows,
  order: 40,
  recommendation: {
    intents: ['relationship'],
    shapes: ['matrix'],
    minItems: 4,
    maxItems: 100,
    complexity: 2,
    renderAs: 'scatter',
  },
};
