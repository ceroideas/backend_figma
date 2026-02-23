import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './NDRChart.data';

export const meta: ChartMeta = {
  id: 'ndr',
  category: 'bar-chart',
  comparison: ['time-series'],
  title: 'Net Dollar Retention',
  subtitle: 'Revenue retention and expansion trends over time',
  componentName: 'NDRChart',
  getData: toExportRows,
  order: 239,
  tags: ['finance', 'saas'],
  tamboDescription: 'Visualizes Net Dollar Retention (NDR) over time, decomposing revenue into gross retention, expansion, and contraction layers. Ideal for SaaS metrics showing whether existing customer revenue is growing or shrinking month over month.',
  recommendation: {
    intents: ['trend', 'compare'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 4,
    maxItems: 30,
    complexity: 2,
    renderAs: 'line',
  },
};
