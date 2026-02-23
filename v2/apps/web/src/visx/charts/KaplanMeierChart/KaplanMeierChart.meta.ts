import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './KaplanMeierChart.data';

export const meta: ChartMeta = {
  id: 'kaplanmeier',
  category: 'line-chart',
  comparison: ['time-series', 'frequency'],
  title: 'Kaplan-Meier Curve',
  subtitle: 'Survival analysis step function comparing treatment vs control groups',
  componentName: 'KaplanMeierChart',
  getData: toExportRows,
  order: 93,
  recommendation: { intents: ['trend', 'compare'], shapes: ['timeseries', 'multi-series'], minItems: 5, maxItems: 100, complexity: 3, renderAs: 'line' },
  tamboDescription: 'Kaplan-Meier survival curve showing step-function probability of survival over time, comparing multiple groups (e.g. Treatment vs Control). Censored observations are marked with tick marks. Ideal for clinical trial analysis, reliability engineering, and any time-to-event data where subjects may drop out.',
};
