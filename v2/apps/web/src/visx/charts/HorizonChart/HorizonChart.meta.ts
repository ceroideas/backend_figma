import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './HorizonChart.data';

export const meta: ChartMeta = {
  id: 'horizon',
  category: 'horizon-graph',
  comparison: ['time-series'],
  title: 'Multi-Series Trends',
  subtitle: 'Horizon chart showing compact layered bands for multiple time series',
  componentName: 'HorizonChart',
  getData: toExportRows,
  order: 49,
  tamboDescription: 'Displays multiple time series as compact layered color bands stacked vertically, using color intensity to encode magnitude and direction (positive/negative). Ideal for comparing many time series simultaneously in limited space, spotting trends, anomalies, and divergences across metrics like revenue, expenses, and growth rates.',
  recommendation: { intents: ['trend', 'compare'], shapes: ['timeseries', 'multi-series'], minItems: 10, maxItems: 200, complexity: 3, renderAs: 'area' },
};
