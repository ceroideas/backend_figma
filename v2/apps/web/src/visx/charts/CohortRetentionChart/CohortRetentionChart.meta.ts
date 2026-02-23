import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CohortRetentionChart.data';

export const meta: ChartMeta = {
  id: 'cohortretention',
  category: 'heatmap',
  comparison: ['time-series', 'frequency'],
  title: 'Customer Retention',
  subtitle: 'Monthly cohort retention rates over 12 months',
  componentName: 'CohortRetentionChart',
  getData: toExportRows,
  order: 235,
  tags: ['finance', 'saas'],
  tamboDescription: 'Displays user retention across monthly cohorts as a color-coded matrix, showing how each signup cohort retains over subsequent months — ideal for SaaS churn analysis and product engagement tracking',
  recommendation: {
    intents: ['trend', 'compare'],
    shapes: ['matrix', 'multi-series'],
    minItems: 6,
    maxItems: 100,
    complexity: 3,
    renderAs: 'line',
  },
};
