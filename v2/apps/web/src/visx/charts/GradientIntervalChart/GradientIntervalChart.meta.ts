import type { ChartMeta } from '@core/types';
import { toExportRows } from './GradientIntervalChart.data';

export const meta: ChartMeta = {
  id: 'gradient-interval',
  category: 'dot-plot',
  comparison: ['item', 'frequency'],
  title: 'Election Forecast Margins',
  subtitle: 'Gradient intervals with nested 50%, 80%, 95% bands per category',
  componentName: 'GradientIntervalChart',
  getData: toExportRows,
  order: 100,
  tamboDescription: 'Modern error bar visualization using horizontal interval strips where opacity encodes certainty. Three nested bands (50%, 80%, 95%) plus point estimate dot. Ideal for comparing uncertainty across categories, election forecasts, or any scenario requiring side-by-side confidence interval comparison.',
  recommendation: {
    intents: ['compare', 'distribution'],
    shapes: ['categorical'],
    minItems: 3,
    maxItems: 20,
    complexity: 2,
    renderAs: 'lollipop',
  },
  performanceProfile: {
    maxItems: 50,
    renderTech: 'svg',
    complexity: 'low',
  },
  a11y: {
    screenReaderStrategy: 'table',
    colorSafeModes: ['label'],
    reducedMotionSupport: true,
    keyboardNavigable: false,
  },
  missingness: 'skip',
};
