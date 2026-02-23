import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './KPICardChart.data';

export const meta: ChartMeta = {
  id: 'kpicard',
  category: 'glyph-chart',
  comparison: ['item'],
  title: 'Key Metrics Dashboard',
  subtitle: 'Core KPIs with trends and targets',
  componentName: 'KPICardChart',
  getData: toExportRows,
  order: 243,
  tags: ['finance', 'analytics'],
  tamboDescription: 'Displays key performance indicators as a card grid with big numbers, trend sparklines, delta badges, and target progress bars — ideal for executive dashboards summarising a handful of top-level metrics with their recent trajectories and goals.',
  recommendation: { intents: ['progress', 'compare'], shapes: ['categorical'], minItems: 1, maxItems: 8, complexity: 1, renderAs: 'bar' },
};
