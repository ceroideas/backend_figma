import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './VolatilityConeChart.data';

export const meta: ChartMeta = {
  id: 'volatilitycone',
  category: 'area-chart',
  comparison: ['time-series', 'frequency'],
  title: 'Volatility Term Structure',
  subtitle: 'Realized volatility percentiles across holding periods',
  componentName: 'VolatilityConeChart',
  getData: toExportRows,
  order: 208,
  tags: ['finance', 'portfolio'],
  recommendation: {
    intents: ['distribution', 'trend'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 5,
    maxItems: 30,
    complexity: 3,
    renderAs: 'area',
  },
  tamboDescription: 'Displays realized volatility percentile bands (10th–90th) across holding periods as a cone-shaped area chart with the current volatility overlaid as dots, ideal for comparing whether current market volatility is historically high or low relative to its term structure.',
};
