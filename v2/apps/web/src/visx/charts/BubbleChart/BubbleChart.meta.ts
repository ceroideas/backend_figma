import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BubbleChart.data';

export const meta: ChartMeta = {
  id: 'bubble',
  category: 'bubble-chart',
  comparison: ['correlation'],
  title: 'Country Indicators',
  subtitle: 'Bubble chart — GDP vs life expectancy, sized by population',
  componentName: 'BubbleChart',
  getData: toExportRows,
  order: 17,
  tamboDescription: 'Plots data points as circles on an X-Y plane where position encodes two numeric dimensions and circle size encodes a third, ideal for comparing entities across three variables simultaneously (e.g., GDP vs life expectancy sized by population)',
  recommendation: {
    intents: ['relationship', 'compare'],
    shapes: ['xy', 'categorical'],
    minItems: 3,
    maxItems: 50,
    complexity: 2,
    renderAs: 'scatter',
  },
};
