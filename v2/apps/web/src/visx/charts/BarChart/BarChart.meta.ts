import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BarChart.data';

export const meta: ChartMeta = {
  id: 'bar',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'Department Performance',
  subtitle: 'Grouped bar chart with staggered scale-up animation',
  componentName: 'BarChart',
  getData: toExportRows,
  order: 5,
  reviewed: true,
  tamboDescription: 'Vertical bar chart for categorical department data with staggered scale-up animation',
  recommendation: {
    intents: ['compare', 'ranking'],
    shapes: ['categorical', 'ranking'],
    minItems: 2,
    maxItems: 15,
    complexity: 1,
    renderAs: 'bar',
  },
  performanceProfile: {
    maxItems: 100,
    renderTech: 'svg',
    complexity: 'low',
  },
  a11y: {
    screenReaderStrategy: 'table',
    colorSafeModes: ['label', 'pattern'],
    reducedMotionSupport: true,
    keyboardNavigable: false,
  },
  missingness: 'zero-fill',
};
