import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './PaybackPeriodChart.data';

export const meta: ChartMeta = {
  id: 'paybackperiod',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Investment Payback',
  subtitle: 'Cumulative cash flow and payback period analysis',
  componentName: 'PaybackPeriodChart',
  getData: toExportRows,
  order: 244,
  tags: ['finance', 'valuation'],
  tamboDescription: 'Visualizes cumulative cash flow over time to identify the payback period — the point where an investment breaks even. Shows negative (pre-payback) and positive (post-payback) areas with a marker at the crossover month. Ideal for investment analysis, capital budgeting, and ROI evaluation.',
  recommendation: {
    intents: ['trend', 'progress'],
    shapes: ['timeseries', 'categorical'],
    minItems: 3,
    maxItems: 30,
    complexity: 2,
    renderAs: 'area',
  },
};
