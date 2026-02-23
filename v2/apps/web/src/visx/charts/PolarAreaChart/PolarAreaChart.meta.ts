import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './PolarAreaChart.data';

export const meta: ChartMeta = {
  id: 'polararea',
  category: 'pie-chart',
  comparison: ['component', 'item'],
  title: 'Monthly Sales',
  subtitle: 'Polar area chart showing sales magnitude by month',
  componentName: 'PolarAreaChart',
  getData: toExportRows,
  order: 35,
  tamboDescription: 'Visualizes categorical data as sectors radiating from a center point, where each sector has equal angle but variable radius representing magnitude. Ideal for comparing cyclical or periodic data such as monthly sales, seasonal patterns, or performance across fixed categories where the radial distance encodes value.',
  recommendation: {
    intents: ['composition', 'compare'],
    shapes: ['categorical', 'proportions'],
    minItems: 3,
    maxItems: 12,
    complexity: 2,
    renderAs: 'radar',
  },
};
