import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './StripPlot.data';

export const meta: ChartMeta = {
  id: 'strip',
  category: 'strip-plot',
  comparison: ['frequency'],
  title: 'Deal Size Distribution',
  subtitle: 'Strip plot showing individual deal sizes with jittered dots per quarter',
  componentName: 'StripPlot',
  getData: toExportRows,
  order: 48,
  tamboDescription: 'Displays individual data points as jittered dots along categorical strips with median markers, ideal for comparing distributions across categories and spotting outliers in small-to-medium datasets',
  recommendation: {
    intents: ['distribution', 'compare'],
    shapes: ['distribution', 'categorical'],
    minItems: 5,
    maxItems: 200,
    complexity: 2,
    renderAs: 'scatter',
  },
};
