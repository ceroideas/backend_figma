import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ContourPlot.data';

export const meta: ChartMeta = {
  id: 'contour',
  category: 'density-plot',
  comparison: ['frequency', 'correlation'],
  title: 'Point Density',
  subtitle: 'Contour plot showing 2D kernel density estimation of clustered data',
  componentName: 'ContourPlot',
  getData: toExportRows,
  order: 68,
  tamboDescription: 'Visualizes point density in two-dimensional space using kernel density estimation, rendering a heatmap grid of density cells with a scatter overlay. Ideal for revealing clusters, hotspots, and spatial distribution patterns in large X-Y datasets.',
  recommendation: {
    intents: ['distribution', 'relationship'],
    shapes: ['xy', 'distribution'],
    minItems: 20,
    maxItems: 1000,
    complexity: 3,
    renderAs: 'scatter',
  },
};
