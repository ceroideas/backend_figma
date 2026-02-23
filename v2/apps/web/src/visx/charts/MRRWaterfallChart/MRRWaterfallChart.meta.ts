import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './MRRWaterfallChart.data';

export const meta: ChartMeta = {
  id: 'mrrwaterfall',
  category: 'bar-chart',
  comparison: ['component', 'time-series'],
  title: 'MRR Movement',
  subtitle: 'Monthly recurring revenue changes by category',
  componentName: 'MRRWaterfallChart',
  getData: toExportRows,
  order: 236,
  tags: ['finance', 'saas'],
  tamboDescription: 'Visualizes monthly recurring revenue (MRR) movements as a waterfall with starting total, growth components (new business, expansion, reactivation), decline components (contraction, churn), and ending total. Ideal for SaaS revenue bridge analysis showing how each category contributes to net MRR change.',
  recommendation: {
    intents: ['composition', 'trend'],
    shapes: ['categorical', 'timeseries'],
    minItems: 4,
    maxItems: 15,
    complexity: 2,
    renderAs: 'waterfall',
  },
};
