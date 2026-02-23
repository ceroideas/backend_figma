import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BrushChart.data';

export const meta: ChartMeta = {
  id: 'brush',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Sales Evolution',
  subtitle: 'Interactive brush chart — drag the mini chart to zoom into a time range',
  componentName: 'BrushChart',
  getData: toExportRows,
  order: 1,
  tamboDescription: 'Interactive area chart with brush zoom — drag the mini chart to focus on a time range',
  recommendation: {
    intents: ['trend'],
    shapes: ['timeseries'],
    minItems: 10,
    maxItems: 500,
    complexity: 2,
    renderAs: 'line',
  },
};
