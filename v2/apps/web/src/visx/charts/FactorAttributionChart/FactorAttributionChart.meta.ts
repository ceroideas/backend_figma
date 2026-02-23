import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './FactorAttributionChart.data';

export const meta: ChartMeta = {
  id: 'factorattribution',
  category: 'bar-chart',
  comparison: ['component'],
  title: 'Return Attribution',
  subtitle: 'Brinson-style factor decomposition of portfolio returns',
  componentName: 'FactorAttributionChart',
  getData: toExportRows,
  order: 206,
  tags: ['finance', 'portfolio'],
  recommendation: { intents: ['composition', 'compare'], shapes: ['categorical', 'multi-series'], minItems: 3, maxItems: 15, complexity: 2, renderAs: 'bar' },
  tamboDescription: 'Decomposes portfolio returns into individual factor contributions (e.g. Market, Value, Momentum) shown as horizontal bars in basis points, with a total row summarizing net performance attribution',
};
