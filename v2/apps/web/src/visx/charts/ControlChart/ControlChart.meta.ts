import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ControlChart.data';

export const meta: ChartMeta = {
  id: 'controlchart',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Process Control',
  subtitle: 'Control chart with UCL, LCL, and centre line for process monitoring',
  componentName: 'ControlChart',
  getData: toExportRows,
  order: 93,
  tamboDescription: 'Statistical process control chart with upper/lower control limits and out-of-control point highlighting',
  recommendation: {
    intents: ['trend', 'deviation'],
    shapes: ['timeseries'],
    minItems: 10,
    maxItems: 100,
    complexity: 2,
    renderAs: 'line',
  },
};
