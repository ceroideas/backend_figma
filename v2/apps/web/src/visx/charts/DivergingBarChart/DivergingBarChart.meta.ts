import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DivergingBarChart.data';

export const meta: ChartMeta = {
  id: 'divergingbar',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'Employee Survey',
  subtitle: 'Diverging bar chart showing agreement vs disagreement on workplace topics',
  componentName: 'DivergingBarChart',
  getData: toExportRows,
  order: 50,
  recommendation: { intents: ['deviation', 'compare'], shapes: ['categorical'], minItems: 2, maxItems: 20, complexity: 2, renderAs: 'bar' },
  tamboDescription: 'Visualizes survey-style Likert scale responses as stacked horizontal bars diverging from a center axis, showing the balance between positive and negative sentiment across multiple questions or categories',
};
