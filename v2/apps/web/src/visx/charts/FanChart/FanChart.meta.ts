import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './FanChart.data';
import { resolver } from './FanChart.resolver';

export const meta: ChartMeta = {
  id: 'fan',
  category: 'area-chart',
  comparison: ['time-series', 'frequency'],
  title: 'Revenue Forecast',
  subtitle: 'Fan chart with confidence bands showing 1σ, 2σ and 3σ forecast intervals',
  componentName: 'FanChart',
  getData: toExportRows,
  order: 2,
  tamboDescription: 'Visualizes historical time-series data alongside a forecast with expanding confidence bands (68%, 90%, 95% intervals). Ideal for revenue projections, demand forecasting, or any scenario where you need to communicate uncertainty ranges over a future time horizon.',
  recommendation: { intents: ['trend', 'distribution'], shapes: ['timeseries', 'multi-series'], minItems: 5, maxItems: 50, complexity: 3, renderAs: 'area' },
  performanceProfile: {
    maxItems: 200,
    renderTech: 'svg',
    complexity: 'medium',
  },
  a11y: {
    screenReaderStrategy: 'summary',
    colorSafeModes: ['label', 'shape'],
    reducedMotionSupport: true,
    keyboardNavigable: false,
  },
  missingness: 'interpolate',
  resolver,
};
