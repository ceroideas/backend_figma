import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './McKinseyMatrix.data';

export const meta: ChartMeta = {
  id: 'mckinseymatrix',
  category: 'heatmap',
  comparison: ['framework'],
  title: 'Portfolio Strategy',
  subtitle: 'GE-McKinsey 9-box matrix plotting units by attractiveness and strength',
  componentName: 'McKinseyMatrix',
  getData: toExportRows,
  order: 82,
  tamboDescription: 'Displays a GE-McKinsey 9-box strategic portfolio matrix plotting business units by industry attractiveness vs competitive strength, with revenue-sized bubbles and invest/hold/harvest zone coloring. Ideal for portfolio strategy analysis and resource allocation decisions.',
  recommendation: {
    intents: ['compare', 'relationship'],
    shapes: ['xy', 'categorical'],
    minItems: 2,
    maxItems: 20,
    complexity: 3,
    renderAs: 'scatter',
  },
};
