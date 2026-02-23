import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './VoronoiChart.data';

export const meta: ChartMeta = {
  id: 'voronoi',
  category: 'voronoi-diagram',
  comparison: ['correlation'],
  title: 'Spatial Clusters',
  subtitle: 'Voronoi tessellation showing proximity-based spatial data partitioning',
  componentName: 'VoronoiChart',
  getData: toExportRows,
  order: 61,
  tamboDescription: 'Visualizes spatial proximity relationships by partitioning a 2D plane into cells around seed points using Voronoi tessellation, with cells colored by category and opacity modulated by value — ideal for showing territorial influence, nearest-neighbor regions, and spatial clustering patterns',
  recommendation: {
    intents: ['geospatial', 'relationship'],
    shapes: ['xy'],
    minItems: 5,
    maxItems: 200,
    complexity: 3,
    renderAs: 'scatter',
  },
};
