import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BulletChart.data';

export const meta: ChartMeta = {
  id: 'bullet',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'KPI Dashboard',
  subtitle: 'Bullet chart showing actual vs target for key metrics',
  componentName: 'BulletChart',
  getData: toExportRows,
  order: 24,
  tamboDescription: 'Compares actual performance against target values and qualitative ranges (poor, satisfactory, good) for multiple KPIs in a compact horizontal layout, ideal for dashboards tracking progress toward goals.',
  recommendation: {
    intents: ['progress', 'compare'],
    shapes: ['categorical'],
    minItems: 1,
    maxItems: 8,
    complexity: 2,
    renderAs: 'horizontalbar',
  },
};
