import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RadialBarChart.data';

export const meta: ChartMeta = {
  id: 'radialbar',
  category: 'radar-chart',
  comparison: ['item'],
  title: 'Skill Levels',
  subtitle: 'Radial bar chart showing proficiency in different areas',
  componentName: 'RadialBarChart',
  tamboDescription: 'Displays categorical values as angular wedges radiating from a center, where each wedge length encodes magnitude. Ideal for comparing scores or metrics across categories in a circular layout, such as skill proficiency levels or performance ratings.',
  getData: toExportRows,
  order: 27,
  recommendation: {
    intents: ['compare', 'composition'],
    shapes: ['categorical', 'proportions'],
    minItems: 3,
    maxItems: 12,
    complexity: 2,
    renderAs: 'bar',
  },
};
