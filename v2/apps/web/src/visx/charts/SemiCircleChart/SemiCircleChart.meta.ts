import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SemiCircleChart.data';

export const meta: ChartMeta = {
  id: 'semicircle',
  category: 'donut-chart',
  comparison: ['component'],
  title: 'Customer Satisfaction',
  subtitle: 'Semi-circle gauge showing overall satisfaction score',
  componentName: 'SemiCircleChart',
  getData: toExportRows,
  order: 22,
  tamboDescription: 'Displays a single metric as a half-circle gauge showing progress toward a maximum value, ideal for KPIs like satisfaction scores, completion rates, or percentage-based targets',
  recommendation: {
    intents: ['composition', 'progress'],
    shapes: ['proportions'],
    minItems: 2,
    maxItems: 6,
    complexity: 2,
    renderAs: 'donut',
  },
};
