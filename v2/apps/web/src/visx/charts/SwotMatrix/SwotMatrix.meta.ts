import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SwotMatrix.data';

export const meta: ChartMeta = {
  id: 'swotmatrix',
  category: 'heatmap',
  comparison: ['framework'],
  title: 'SWOT Analysis',
  subtitle: 'Strategic planning matrix of strengths, weaknesses, opportunities and threats',
  componentName: 'SwotMatrix',
  getData: toExportRows,
  order: 80,
  tamboDescription: 'Displays a SWOT analysis as a 2x2 matrix showing Strengths, Weaknesses, Opportunities, and Threats in colored quadrants with bullet-point items, ideal for strategic planning and competitive analysis',
  recommendation: {
    intents: ['compare', 'composition'],
    shapes: ['categorical', 'matrix'],
    minItems: 4,
    maxItems: 20,
    complexity: 3,
    renderAs: 'treemap',
  },
};
