import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './NestedDonutChart.data';

export const meta: ChartMeta = {
  id: 'nesteddonut',
  category: 'donut-chart',
  comparison: ['component'],
  title: 'Marketing Channels',
  subtitle: 'Nested donut chart showing multi-level marketing budget allocation',
  componentName: 'NestedDonutChart',
  tamboDescription: 'Nested donut chart displaying hierarchical part-to-whole relationships across multiple concentric rings, ideal for showing how broad categories break down into subcategories and further detail levels such as marketing budget allocation',
  getData: toExportRows,
  order: 56,
  recommendation: {
    intents: ['composition', 'compare'],
    shapes: ['proportions', 'multi-series'],
    minItems: 2,
    maxItems: 12,
    complexity: 3,
    renderAs: 'donut',
  },
};
