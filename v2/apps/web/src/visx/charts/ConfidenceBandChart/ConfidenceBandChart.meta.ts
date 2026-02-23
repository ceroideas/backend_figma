import type { ChartMeta } from '@core/types';
import { toExportRows } from './ConfidenceBandChart.data';

export const meta: ChartMeta = {
  id: 'confidence-band',
  category: 'scatter-plot',
  comparison: ['correlation'],
  title: 'Ad Spend vs Revenue',
  subtitle: 'OLS regression with 95% confidence and prediction intervals',
  componentName: 'ConfidenceBandChart',
  getData: toExportRows,
  order: 100,
  tamboDescription: 'Scatter plot with OLS regression line and shaded 95% confidence interval (CI) and prediction interval (PI) bands. Bands widen parabolically at extremes. Ideal for showing regression uncertainty, validating linear relationships, and communicating prediction ranges.',
  recommendation: {
    intents: ['relationship', 'trend'],
    shapes: ['xy'],
    minItems: 10,
    maxItems: 500,
    complexity: 2,
    renderAs: 'scatter',
  },
  performanceProfile: {
    maxItems: 500,
    renderTech: 'svg',
    complexity: 'medium',
  },
  a11y: {
    screenReaderStrategy: 'summary',
    colorSafeModes: ['label', 'shape'],
    reducedMotionSupport: true,
    keyboardNavigable: false,
  },
  missingness: 'skip',
};
