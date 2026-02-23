import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BreakevenChart.data';

export const meta: ChartMeta = {
  id: 'breakeven',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Breakeven Analysis',
  subtitle: 'Cost structure and breakeven point visualization',
  componentName: 'BreakevenChart',
  tamboDescription: 'Visualizes the breakeven point where revenue equals total costs, showing fixed cost, total cost, and revenue lines with shaded profit and loss zones to analyze cost structure and pricing viability',
  getData: toExportRows,
  order: 213,
  tags: ['finance', 'corporate'],
  recommendation: {
    intents: ['trend', 'compare'],
    shapes: ['timeseries', 'xy'],
    minItems: 3,
    maxItems: 30,
    complexity: 2,
    renderAs: 'line',
  },
};
