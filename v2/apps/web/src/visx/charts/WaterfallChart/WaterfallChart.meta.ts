import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows, toDetailRows, toPivotRows } from './WaterfallChart.data';
import { resolver } from './WaterfallChart.resolver';

export const meta: ChartMeta = {
  id: 'waterfall',
  category: 'bar-chart',
  comparison: ['component'],
  title: 'MRR Waterfall',
  subtitle: 'Waterfall chart showing monthly recurring revenue changes',
  componentName: 'WaterfallChart',
  getData: toExportRows,
  order: 4,
  tamboDescription: 'Waterfall chart showing MRR changes with positive, negative, and total bars with connectors',
  getDataSections: () => [
    { label: 'Line Items', data: toDetailRows() },
    { label: 'Category Summary', data: toPivotRows() },
  ],
  recommendation: {
    intents: ['composition', 'deviation'],
    shapes: ['categorical'],
    minItems: 3,
    maxItems: 15,
    complexity: 2,
    renderAs: 'waterfall',
  },
  resolver,
};
