import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CoxcombChart.data';

export const meta: ChartMeta = {
  id: 'coxcomb',
  category: 'pie-chart',
  comparison: ['component', 'item'],
  title: 'Seasonal Mortality Patterns',
  subtitle: 'Nightingale coxcomb chart with variable-radius polar wedges',
  componentName: 'CoxcombChart',
  getData: toExportRows,
  order: 81,
  tamboDescription: 'Displays categorical values as variable-radius wedges in a polar layout (Nightingale rose chart). Each category gets an equal angular slice with radius proportional to its value, ideal for comparing cyclical or seasonal data like monthly patterns.',
  recommendation: {
    intents: ['composition', 'compare'],
    shapes: ['categorical', 'proportions'],
    minItems: 3,
    maxItems: 12,
    complexity: 2,
    renderAs: 'radar',
  },
};
