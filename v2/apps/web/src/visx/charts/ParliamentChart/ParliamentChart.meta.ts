import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ParliamentChart.data';

export const meta: ChartMeta = {
  id: 'parliament',
  category: 'pictogram',
  comparison: ['component'],
  title: 'Parliament Seat Composition',
  subtitle: 'Semicircle parliament chart with party-coloured seat dots',
  componentName: 'ParliamentChart',
  tamboDescription: 'Visualizes legislative seat composition as a semicircle of colored dots arranged in concentric arcs. Each dot represents one seat, colored by political party. Ideal for showing parliamentary proportions, coalition balances, and party representation in elected bodies.',
  getData: toExportRows,
  order: 82,
  recommendation: {
    intents: ['composition'],
    shapes: ['proportions', 'categorical'],
    minItems: 2,
    maxItems: 10,
    complexity: 2,
    renderAs: 'donut',
  },
};
