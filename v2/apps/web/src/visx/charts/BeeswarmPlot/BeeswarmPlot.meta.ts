import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BeeswarmPlot.data';

export const meta: ChartMeta = {
  id: 'beeswarm',
  category: 'beeswarm',
  comparison: ['frequency'],
  title: 'Department Salaries',
  subtitle: 'Beeswarm plot showing individual salary points by department',
  componentName: 'BeeswarmPlot',
  getData: toExportRows,
  order: 92,
  tamboDescription: 'Force-positioned dot plot showing individual data points along a single axis without overlap, grouped by category',
  recommendation: {
    intents: ['distribution', 'compare'],
    shapes: ['distribution', 'categorical'],
    minItems: 10,
    maxItems: 200,
    complexity: 2,
    renderAs: 'scatter',
  },
};
