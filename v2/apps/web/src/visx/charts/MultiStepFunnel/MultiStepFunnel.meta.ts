import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './MultiStepFunnel.data';

export const meta: ChartMeta = {
  id: 'multistepfunnel',
  category: 'pyramid-chart',
  comparison: ['flow', 'component'],
  title: 'Multi-Step Funnel',
  subtitle: 'Conversion rates through sequential product stages with time-to-convert',
  componentName: 'MultiStepFunnel',
  getData: toExportRows,
  order: 176,
  reviewed: false,
  tamboDescription: 'Enhanced funnel chart showing progressive conversion through product stages with conversion rates and time-to-convert annotations',
  recommendation: {
    intents: ['flow', 'composition'],
    shapes: ['categorical'],
    minItems: 3,
    maxItems: 10,
    complexity: 2,
    renderAs: 'bar',
  },
};
