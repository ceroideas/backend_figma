import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ProgressChart.data';

export const meta: ChartMeta = {
  id: 'progress',
  category: 'donut-chart',
  comparison: ['component'],
  title: 'Goal Progress',
  subtitle: 'Circular progress rings showing completion toward targets',
  componentName: 'ProgressChart',
  getData: toExportRows,
  order: 33,
  tamboDescription: 'Displays concentric circular progress rings showing completion percentage toward targets for multiple metrics, ideal for KPI dashboards and goal tracking with an overall score at the center',
  recommendation: {
    intents: ['progress'],
    shapes: ['categorical', 'proportions'],
    minItems: 1,
    maxItems: 5,
    complexity: 1,
    renderAs: 'horizontalbar',
  },
};
