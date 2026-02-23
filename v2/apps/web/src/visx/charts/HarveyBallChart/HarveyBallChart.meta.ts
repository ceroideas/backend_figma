import type { ChartMeta } from '@core/types';
import { toExportRows } from './HarveyBallChart.data';

export const meta: ChartMeta = {
  id: 'harveyball',
  category: 'donut-chart',
  comparison: ['item'],
  title: 'Feature Comparison',
  subtitle: 'Harvey ball matrix showing feature completion levels across products',
  componentName: 'HarveyBallChart',
  getData: toExportRows,
  order: 76,
  recommendation: { intents: ['progress', 'compare'], shapes: ['categorical', 'proportions'], minItems: 1, maxItems: 12, complexity: 2, renderAs: 'donut' },
  tamboDescription: 'Displays a matrix of Harvey balls (partially filled circles at 0/25/50/75/100%) comparing multiple items across evaluation criteria, ideal for product feature comparisons, capability assessments, or maturity scorecards where discrete completion levels replace numeric scores.',
};
