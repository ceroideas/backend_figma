import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RuleOf40Chart.data';

export const meta: ChartMeta = {
  id: 'ruleof40',
  category: 'scatter-plot',
  comparison: ['correlation'],
  title: 'Rule of 40',
  subtitle: 'Revenue growth rate plus profit margin benchmark',
  componentName: 'RuleOf40Chart',
  getData: toExportRows,
  order: 238,
  tags: ['finance', 'saas'],
  recommendation: {
    intents: ['relationship', 'compare'],
    shapes: ['xy', 'categorical'],
    minItems: 3,
    maxItems: 30,
    complexity: 2,
    renderAs: 'scatter',
  },
};
