import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ParetoChart.data';

export const meta: ChartMeta = {
  id: 'pareto',
  category: 'bar-chart',
  comparison: ['item', 'component'],
  title: 'Defect Pareto Analysis',
  subtitle: 'Bar chart with cumulative percentage line showing the 80/20 rule',
  componentName: 'ParetoChart',
  getData: toExportRows,
  order: 92,
  tamboDescription: 'Pareto chart with descending bars and cumulative percentage line for 80/20 analysis',
  recommendation: {
    intents: ['ranking', 'composition'],
    shapes: ['categorical', 'ranking'],
    minItems: 3,
    maxItems: 15,
    complexity: 2,
    renderAs: 'bar',
  },
};
