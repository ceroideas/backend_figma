import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RidgelineChart.data';

export const meta: ChartMeta = {
  id: 'ridgeline',
  category: 'frequency-trails',
  comparison: ['frequency', 'item'],
  title: 'Distribution Patterns',
  subtitle: 'Ridgeline chart (joy plot) showing overlapping density distributions',
  componentName: 'RidgelineChart',
  getData: toExportRows,
  order: 38,
  recommendation: {
    intents: ['distribution', 'trend'],
    shapes: ['distribution', 'multi-series'],
    minItems: 10,
    maxItems: 200,
    complexity: 3,
    renderAs: 'area',
  },
};
