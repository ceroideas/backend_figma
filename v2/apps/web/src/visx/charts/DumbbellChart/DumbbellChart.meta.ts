import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DumbbellChart.data';

export const meta: ChartMeta = {
  id: 'dumbbell',
  category: 'dumbbell-chart',
  comparison: ['item'],
  title: 'Year-over-Year Change',
  subtitle: 'Dumbbell chart comparing 2023 vs 2024 department scores',
  componentName: 'DumbbellChart',
  getData: toExportRows,
  order: 19,
  tamboDescription: 'Compares two values per category using connected dots on a shared axis, ideal for showing before-and-after changes, range differences, or paired comparisons across departments or groups',
  recommendation: { intents: ['compare', 'deviation'], shapes: ['categorical', 'range'], minItems: 2, maxItems: 20, complexity: 2, renderAs: 'lollipop' },
};
