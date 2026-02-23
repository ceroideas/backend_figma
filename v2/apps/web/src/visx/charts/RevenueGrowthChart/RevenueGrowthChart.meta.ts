import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RevenueGrowthChart.data';

export const meta: ChartMeta = {
  id: 'revenue-growth',
  category: 'scatter-plot',
  comparison: ['time-series', 'item'],
  title: 'AI Revenue Growth',
  subtitle: 'Log-scale revenue comparison with exponential trend lines and confidence bands',
  componentName: 'RevenueGrowthChart',
  getData: toExportRows,
  order: 100,
  tamboDescription: 'Logarithmic scatter plot comparing annualized revenue growth of multiple companies over time, with exponential trend lines, confidence bands, and growth rate annotations',
  recommendation: {
    intents: ['trend', 'compare'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 4,
    maxItems: 100,
    complexity: 3,
    renderAs: 'scatter',
  },
};
