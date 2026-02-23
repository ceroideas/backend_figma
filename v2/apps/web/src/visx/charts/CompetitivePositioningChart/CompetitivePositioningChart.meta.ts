import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CompetitivePositioningChart.data';

export const meta: ChartMeta = {
  id: 'competitivepos',
  category: 'scatter-plot',
  comparison: ['framework'],
  title: 'Market Positioning',
  subtitle: 'Perceptual map of competitive landscape',
  componentName: 'CompetitivePositioningChart',
  getData: toExportRows,
  order: 223,
  tags: ['strategy', 'consulting'],
  tamboDescription: 'Plots competitors on a price-vs-quality perceptual map with bubble size encoding market share, ideal for strategic positioning analysis and identifying competitive gaps in a market landscape',
  recommendation: {
    intents: ['compare', 'relationship'],
    shapes: ['xy', 'categorical'],
    minItems: 3,
    maxItems: 20,
    complexity: 2,
    renderAs: 'scatter',
  },
};
