import type { ChartMeta } from '@core/types';
import { toExportRows } from './GroupedBarChart.data';

export const meta: ChartMeta = {
  id: 'groupedbar',
  category: 'stacked-bar-chart',
  comparison: ['item'],
  title: 'Regional Performance',
  subtitle: 'Grouped bar chart comparing actual vs budget vs forecast',
  componentName: 'GroupedBarChart',
  getData: toExportRows,
  order: 13,
  tamboDescription: 'Compares multiple numeric series side-by-side within categorical groups using clustered vertical bars. Ideal for comparing actual vs budget vs forecast across regions, or any scenario where you need to contrast several measures for each category.',
  recommendation: { intents: ['compare'], shapes: ['categorical', 'multi-series'], minItems: 2, maxItems: 10, complexity: 2, renderAs: 'bar' },
};
