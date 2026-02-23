import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ScatterMatrix.data';

export const meta: ChartMeta = {
  id: 'scattermatrix',
  category: 'scatter-plot',
  comparison: ['correlation'],
  title: 'Feature Relationships',
  subtitle: 'Scatter plot matrix (SPLOM) showing pairwise variable relationships',
  componentName: 'ScatterMatrix',
  getData: toExportRows,
  order: 63,
  tamboDescription: 'Displays a grid of pairwise scatter plots (SPLOM) for multiple numeric variables, revealing correlations and distributions across all dimension pairs at a glance. Ideal for exploring relationships in multivariate datasets like car specifications or sensor readings.',
  recommendation: {
    intents: ['relationship'],
    shapes: ['xy', 'multi-series'],
    minItems: 5,
    maxItems: 100,
    complexity: 4,
    renderAs: 'scatter',
  },
};
