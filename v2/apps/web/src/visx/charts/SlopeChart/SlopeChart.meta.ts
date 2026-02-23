import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SlopeChart.data';

export const meta: ChartMeta = {
  id: 'slope',
  category: 'slope-chart',
  comparison: ['time-series', 'item'],
  title: 'Company Rankings',
  subtitle: 'Slope chart showing ranking changes between 2023 and 2024',
  componentName: 'SlopeChart',
  getData: toExportRows,
  order: 26,
  tamboDescription: 'Visualizes changes in values between two time points using angled lines connecting paired data points, color-coded by direction of change (improved, declined, or stable). Ideal for comparing rankings, scores, or performance metrics across two periods.',
  recommendation: {
    intents: ['compare', 'trend'],
    shapes: ['categorical', 'multi-series'],
    minItems: 2,
    maxItems: 15,
    complexity: 2,
    renderAs: 'slope',
  },
};
