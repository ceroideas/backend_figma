import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './HorizontalBarChart.data';

export const meta: ChartMeta = {
  id: 'horizontalbar',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'Horizontal Bar Chart',
  subtitle: 'Ranking items by value with horizontal bars',
  componentName: 'HorizontalBarChart',
  getData: toExportRows,
  order: 14,
  tamboDescription: 'Horizontal bar chart that ranks categorical items by a numeric value, with bars extending left to right. Ideal for comparing items when category labels are long (e.g., programming languages, product names) since the horizontal layout provides more room for text. Best for ranking or comparison questions with 2–30 items.',
  recommendation: { intents: ['ranking', 'compare'], shapes: ['categorical', 'ranking'], minItems: 2, maxItems: 30, complexity: 1, renderAs: 'horizontalbar' },
};
