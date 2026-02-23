import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './Heatmap.data';

export const meta: ChartMeta = {
  id: 'heatmap',
  category: 'heatmap',
  comparison: ['correlation'],
  title: 'Weekly Activity Heatmap',
  subtitle: 'Heatmap with staggered cell fade-in wave',
  componentName: 'Heatmap',
  getData: toExportRows,
  order: 8,
  reviewed: true,
  tamboDescription: 'Activity heatmap showing weekly patterns across time slots with staggered fade-in',
  recommendation: { intents: ['relationship', 'compare'], shapes: ['matrix'], minItems: 4, maxItems: 400, complexity: 2, renderAs: 'bar' },
};
