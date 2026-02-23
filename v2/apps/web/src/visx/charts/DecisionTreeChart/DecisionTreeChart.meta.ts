import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DecisionTreeChart.data';

export const meta: ChartMeta = {
  id: 'decisiontree',
  category: 'organogram',
  comparison: ['flow'],
  title: 'Investment Decision',
  subtitle: 'Decision tree with expected value analysis',
  componentName: 'DecisionTreeChart',
  getData: toExportRows,
  order: 221,
  tags: ['strategy', 'finance'],
  tamboDescription: 'Visualizes sequential decision paths with chance nodes and outcome payoffs, showing expected value analysis at each branch to support optimal decision-making under uncertainty',
  recommendation: {
    intents: ['flow', 'composition'],
    shapes: ['hierarchical', 'flow'],
    minItems: 3,
    maxItems: 30,
    complexity: 3,
    renderAs: 'treemap',
  },
};
