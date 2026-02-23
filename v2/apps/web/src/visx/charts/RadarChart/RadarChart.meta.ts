import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RadarChart.data';

export const meta: ChartMeta = {
  id: 'radar',
  category: 'radar-chart',
  comparison: ['item'],
  title: 'Developer Skills Comparison',
  subtitle: 'Radar chart with path-draw and pulse animations',
  componentName: 'RadarChart',
  getData: toExportRows,
  order: 10,
  tamboDescription: 'Spider/radar chart comparing developer skill profiles across multiple axes',
  recommendation: {
    intents: ['compare'],
    shapes: ['categorical', 'multi-series'],
    minItems: 3,
    maxItems: 10,
    complexity: 2,
    renderAs: 'radar',
  },
};
