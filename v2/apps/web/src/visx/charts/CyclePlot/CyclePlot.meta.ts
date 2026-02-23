import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CyclePlot.data';

export const meta: ChartMeta = {
  id: 'cycleplot',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Seasonal Patterns',
  subtitle: 'Cycle plot showing monthly patterns across years with averages',
  componentName: 'CyclePlot',
  getData: toExportRows,
  order: 94,
  tamboDescription: 'Seasonal decomposition cycle plot overlaying monthly data across multiple years with average bars',
  recommendation: {
    intents: ['trend', 'compare'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 12,
    maxItems: 120,
    complexity: 3,
    renderAs: 'line',
  },
};
