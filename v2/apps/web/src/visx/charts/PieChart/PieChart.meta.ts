import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './PieChart.data';

export const meta: ChartMeta = {
  id: 'pie',
  category: 'pie-chart',
  comparison: ['component'],
  title: 'Expense Breakdown',
  subtitle: 'Pie chart showing company expense categories',
  componentName: 'PieChart',
  getData: toExportRows,
  order: 21,
  tamboDescription: 'Visualizes proportional composition of categorical data as angular slices of a circle, ideal for showing how parts relate to a whole such as expense breakdowns, market share, or budget allocation with up to 6 categories',
  recommendation: {
    intents: ['composition'],
    shapes: ['proportions'],
    minItems: 2,
    maxItems: 6,
    complexity: 1,
    renderAs: 'donut',
  },
};
