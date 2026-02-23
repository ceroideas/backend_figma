import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CorrelationMatrixChart.data';

export const meta: ChartMeta = {
  id: 'correlationmatrix',
  category: 'heatmap',
  comparison: ['correlation'],
  title: 'Asset Correlations',
  subtitle: 'Correlation matrix of major asset class returns',
  componentName: 'CorrelationMatrixChart',
  getData: toExportRows,
  order: 207,
  tamboDescription: 'Displays pairwise correlation coefficients as a color-coded matrix grid, ideal for revealing relationships between multiple variables such as asset class returns',
  tags: ['finance', 'portfolio'],
  recommendation: {
    intents: ['relationship'],
    shapes: ['matrix'],
    minItems: 4,
    maxItems: 100,
    complexity: 2,
    renderAs: 'bar',
  },
};
