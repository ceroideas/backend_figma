import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DonutChart.data';

export const meta: ChartMeta = {
  id: 'donut',
  category: 'donut-chart',
  comparison: ['component'],
  title: 'Browser Market Share',
  subtitle: 'Donut chart with arc sweep animation',
  componentName: 'DonutChart',
  getData: toExportRows,
  order: 7,
  reviewed: true,
  tamboDescription: 'Donut/pie chart for proportional data like browser market share with arc sweep animation',
  recommendation: { intents: ['composition'], shapes: ['proportions'], minItems: 2, maxItems: 8, complexity: 1, renderAs: 'donut' },
};
