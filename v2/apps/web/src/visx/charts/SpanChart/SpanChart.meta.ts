import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SpanChart.data';

export const meta: ChartMeta = {
  id: 'span',
  category: 'bar-chart',
  comparison: ['item', 'time-series'],
  title: 'Temperature Ranges',
  subtitle: 'Span chart showing annual min-max temperature ranges for world cities',
  componentName: 'SpanChart',
  getData: toExportRows,
  order: 53,
  tamboDescription: 'Visualizes value ranges (min to max) with average markers for each category, ideal for comparing temperature ranges, price bands, or any min-max-avg data across items',
  recommendation: {
    intents: ['compare', 'progress'],
    shapes: ['range', 'categorical'],
    minItems: 2,
    maxItems: 20,
    complexity: 2,
    renderAs: 'horizontalbar',
  },
};
