import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ParallelCoordinates.data';

export const meta: ChartMeta = {
  id: 'parallel',
  category: 'parallel-coordinates',
  comparison: ['correlation'],
  title: 'Multi-Dimension Comparison',
  subtitle: 'Parallel coordinates plot comparing items across 5 dimensions',
  componentName: 'ParallelCoordinates',
  tamboDescription: 'Visualizes multi-dimensional data by plotting each item as a polyline across parallel vertical axes, one per dimension. Ideal for comparing products, entities, or observations across 3+ numeric attributes simultaneously, revealing patterns, trade-offs, and outliers across dimensions like performance, cost, speed, and reliability.',
  getData: toExportRows,
  order: 36,
  recommendation: {
    intents: ['relationship', 'compare'],
    shapes: ['multi-series', 'xy'],
    minItems: 3,
    maxItems: 50,
    complexity: 3,
    renderAs: 'line',
  },
};
