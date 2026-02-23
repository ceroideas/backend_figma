import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './WardleyMap.data';

export const meta: ChartMeta = {
  id: 'wardleymap',
  category: 'scatter-plot',
  comparison: ['framework'],
  title: 'Wardley Map',
  subtitle: 'Value chain evolution map showing component maturity and dependencies',
  componentName: 'WardleyMap',
  getData: toExportRows,
  order: 90,
  tamboDescription: 'Visualizes strategic value chain evolution by plotting components on an evolution axis (Genesis → Commodity) against a visibility axis, with dependency edges connecting related components. Ideal for strategic technology planning, build-vs-buy decisions, and mapping organizational capabilities.',
  recommendation: {
    intents: ['compare', 'relationship'],
    shapes: ['xy', 'categorical'],
    minItems: 3,
    maxItems: 30,
    complexity: 4,
    renderAs: 'scatter',
  },
};
