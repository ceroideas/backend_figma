import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SCurveChart.data';

export const meta: ChartMeta = {
  id: 'scurve',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Technology Adoption',
  subtitle: 'S-curve showing adoption lifecycle stages',
  componentName: 'SCurveChart',
  getData: toExportRows,
  order: 220,
  tags: ['strategy'],
  tamboDescription: 'Visualizes technology or product adoption over time as a sigmoid (S-shaped) curve, divided into lifecycle phases: Innovators, Early Adopters, Early Majority, Late Majority, and Laggards. Ideal for illustrating diffusion of innovation, market penetration forecasts, or growth trajectories that follow a logistic pattern.',
  recommendation: {
    intents: ['trend'],
    shapes: ['timeseries'],
    minItems: 5,
    maxItems: 50,
    complexity: 2,
    renderAs: 'line',
  },
};
