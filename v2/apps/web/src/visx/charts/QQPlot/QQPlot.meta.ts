import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './QQPlot.data';

export const meta: ChartMeta = {
  id: 'qqplot',
  category: 'scatter-plot',
  comparison: ['frequency', 'correlation'],
  title: 'Normal Q-Q Plot',
  subtitle: 'Quantile-quantile plot comparing sample distribution to normal',
  componentName: 'QQPlot',
  getData: toExportRows,
  order: 96,
  tamboDescription: 'Quantile-quantile plot comparing sample quantiles against theoretical normal distribution quantiles with a diagonal reference line',
  recommendation: {
    intents: ['distribution', 'relationship'],
    shapes: ['distribution'],
    minItems: 10,
    maxItems: 200,
    complexity: 3,
    renderAs: 'scatter',
  },
};
