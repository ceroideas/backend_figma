import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './LollipopChart.data';

export const meta: ChartMeta = {
  id: 'lollipop',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'Feature Satisfaction',
  subtitle: 'Lollipop chart showing satisfaction scores per feature',
  componentName: 'LollipopChart',
  getData: toExportRows,
  order: 18,
  tamboDescription: 'Visualizes ranked categorical values as dots on stems extending from a baseline, ideal for comparing scores or magnitudes across items. Works with labeled categories and a single numeric measure. Use instead of a bar chart when you want a cleaner, less ink-heavy comparison of item values.',
  recommendation: { intents: ['ranking', 'compare'], shapes: ['categorical'], minItems: 2, maxItems: 25, complexity: 1, renderAs: 'lollipop' },
};
