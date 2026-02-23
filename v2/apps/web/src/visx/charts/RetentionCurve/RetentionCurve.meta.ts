import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RetentionCurve.data';

export const meta: ChartMeta = {
  id: 'retentioncurve',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Cohort Retention Curves',
  subtitle: 'User retention percentage by cohort over time periods',
  componentName: 'RetentionCurve',
  getData: toExportRows,
  order: 175,
  reviewed: false,
  tamboDescription: 'Cohort retention curves showing user retention percentages across multiple cohorts over successive time periods',
  recommendation: {
    intents: ['trend', 'compare'],
    shapes: ['multi-series', 'timeseries'],
    minItems: 6,
    maxItems: 100,
    complexity: 2,
    renderAs: 'line',
  },
};
