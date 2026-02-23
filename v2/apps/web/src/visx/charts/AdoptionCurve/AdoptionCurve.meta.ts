import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './AdoptionCurve.data';

export const meta: ChartMeta = {
  id: 'adoptioncurve',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Technology Adoption',
  subtitle: 'Bell curve segmented from innovators to laggards',
  componentName: 'AdoptionCurve',
  getData: toExportRows,
  tamboDescription: 'Visualizes the technology adoption lifecycle as a segmented bell curve, showing the five adopter categories (Innovators, Early Adopters, Early Majority, Late Majority, Laggards) with their market share percentages. Ideal for illustrating product adoption patterns and diffusion of innovation concepts.',
  order: 85,
  recommendation: {
    intents: ['trend', 'composition'],
    shapes: ['categorical', 'timeseries'],
    minItems: 3,
    maxItems: 10,
    complexity: 3,
    renderAs: 'area',
  },
};
