import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './AlluvialChart.data';

export const meta: ChartMeta = {
  id: 'alluvial',
  category: 'alluvial-diagram',
  comparison: ['flow', 'time-series'],
  title: 'Customer Segments',
  subtitle: 'Alluvial diagram showing customer segment transitions over time',
  componentName: 'AlluvialChart',
  tamboDescription: 'Visualizes how quantities flow and transition between categories across stages, ideal for showing customer segment migrations, process step conversions, or resource redistribution over time',
  getData: toExportRows,
  order: 66,
  recommendation: {
    intents: ['flow', 'composition'],
    shapes: ['flow', 'multi-series'],
    minItems: 3,
    maxItems: 30,
    complexity: 3,
    renderAs: 'bar',
  },
};
