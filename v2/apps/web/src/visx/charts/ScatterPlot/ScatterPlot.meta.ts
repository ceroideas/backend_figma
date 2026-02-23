import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ScatterPlot.data';

export const meta: ChartMeta = {
  id: 'scatter',
  category: 'scatter-plot',
  comparison: ['correlation'],
  title: 'Performance Metrics',
  subtitle: 'Scatter plot with staggered bubble pop-in',
  componentName: 'ScatterPlot',
  getData: toExportRows,
  order: 11,
  reviewed: true,
  tamboDescription: 'Bubble scatter plot for performance metrics with size encoding and category colors',
  recommendation: {
    intents: ['relationship'],
    shapes: ['xy'],
    minItems: 5,
    maxItems: 500,
    complexity: 1,
    renderAs: 'scatter',
  },
  performanceProfile: {
    maxItems: 500,
    renderTech: 'svg',
    complexity: 'medium',
  },
  a11y: {
    screenReaderStrategy: 'summary',
    colorSafeModes: ['shape', 'label'],
    reducedMotionSupport: true,
    keyboardNavigable: false,
  },
  missingness: 'skip',
};
