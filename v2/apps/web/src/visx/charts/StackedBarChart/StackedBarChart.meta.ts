import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './StackedBarChart.data';

export const meta: ChartMeta = {
  id: 'stackedbar',
  category: 'stacked-bar-chart',
  comparison: ['component', 'item'],
  title: 'Revenue by Product Line',
  subtitle: 'Stacked bar chart showing quarterly product revenue composition',
  componentName: 'StackedBarChart',
  getData: toExportRows,
  order: 12,
  tamboDescription: 'Stacked bar chart showing how multiple categories (e.g. product lines, revenue streams) contribute to a total across discrete periods. Each bar is divided into colored segments representing component values, making it easy to compare both individual contributions and aggregate totals over time. Ideal for quarterly revenue breakdowns, budget composition, or any categorical part-to-whole comparison.',
  recommendation: {
    intents: ['compare', 'composition'],
    shapes: ['categorical', 'multi-series'],
    minItems: 2,
    maxItems: 12,
    complexity: 2,
    renderAs: 'bar',
  },
};
