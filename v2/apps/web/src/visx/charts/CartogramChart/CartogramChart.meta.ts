import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CartogramChart.data';

export const meta: ChartMeta = {
  id: 'cartogram',
  category: 'cartogram',
  comparison: ['item'],
  title: 'US Unemployment',
  subtitle: 'Hex cartogram showing state-level unemployment rates',
  componentName: 'CartogramChart',
  tamboDescription: 'Hex cartogram that maps geographic regions as uniformly-sized hexagons colored by a quantitative value, ideal for comparing rates or metrics across US states without area distortion',
  getData: toExportRows,
  order: 64,
  recommendation: {
    intents: ['geospatial', 'compare'],
    shapes: ['categorical'],
    minItems: 5,
    maxItems: 200,
    complexity: 4,
    renderAs: 'treemap',
  },
};
