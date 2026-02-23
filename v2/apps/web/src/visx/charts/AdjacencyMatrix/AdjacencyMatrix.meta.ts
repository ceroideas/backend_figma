import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './AdjacencyMatrix.data';

export const meta: ChartMeta = {
  id: 'adjacency',
  category: 'heatmap',
  comparison: ['correlation'],
  title: 'Adjacency Matrix',
  subtitle: 'Grid view of service-to-service connections in a microservices architecture',
  componentName: 'AdjacencyMatrix',
  getData: toExportRows,
  order: 96,
  tamboDescription: 'Visualizes pairwise connections between nodes as a color-coded grid, where each cell represents the strength or frequency of the relationship between a source and target. Ideal for showing service-to-service traffic, network adjacency, or any square matrix of interactions.',
  recommendation: {
    intents: ['relationship'],
    shapes: ['matrix'],
    minItems: 4,
    maxItems: 100,
    complexity: 2,
    renderAs: 'bar',
  },
};
