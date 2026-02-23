import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './FunnelChart.data';

export const meta: ChartMeta = {
  id: 'funnel',
  category: 'pyramid-chart',
  comparison: ['flow', 'component'],
  title: 'Sales Funnel',
  subtitle: 'Funnel chart showing conversion pipeline stages',
  componentName: 'FunnelChart',
  getData: toExportRows,
  order: 31,
  tamboDescription: 'Visualizes a sequential conversion pipeline where values decrease at each stage, such as sales funnels, marketing pipelines, or user onboarding flows. Each horizontal stage is proportionally sized by its value, making drop-off rates immediately visible. Ideal for showing how quantities narrow through a multi-step process.',
  recommendation: { intents: ['flow', 'ranking'], shapes: ['categorical'], minItems: 3, maxItems: 8, complexity: 2, renderAs: 'horizontalbar' },
};
