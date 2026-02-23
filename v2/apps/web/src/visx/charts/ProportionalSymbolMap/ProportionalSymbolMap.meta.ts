import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ProportionalSymbolMap.data';

export const meta: ChartMeta = {
  id: 'symbolmap',
  category: 'cartogram',
  comparison: ['item'],
  title: 'Global City Populations',
  subtitle: 'Proportional symbol map with circles sized by population',
  componentName: 'ProportionalSymbolMap',
  getData: toExportRows,
  tamboDescription: 'Plots geographic locations on a simplified world map with circles sized proportionally to a quantitative value such as population. Ideal for comparing magnitudes across cities or regions on a spatial layout.',
  order: 74,
  recommendation: {
    intents: ['geospatial', 'compare'],
    shapes: ['categorical', 'xy'],
    minItems: 3,
    maxItems: 100,
    complexity: 3,
    renderAs: 'scatter',
  },
};
