import type { ChartMeta } from '@core/types';
import { toExportRows } from './PyramidPhasesChart.data';

export const meta: ChartMeta = {
  id: 'pyramid-phases',
  category: 'pyramid-chart',
  comparison: ['hierarchy', 'component'],
  title: 'Pyramid Phases',
  subtitle: 'Tiered pyramid showing hierarchical phases from top-level answer to detailed evidence',
  componentName: 'PyramidPhasesChart',
  getData: toExportRows,
  tamboDescription:
    'Visualizes hierarchical phases as a tiered pyramid shape, where the top tier is the narrowest (main idea / answer) and lower tiers grow wider representing supporting arguments and details. Ideal for the Minto Pyramid Principle, communication frameworks, priority hierarchies, and any concept with layered importance levels.',
  order: 35,
  recommendation: {
    intents: ['composition', 'ranking'],
    shapes: ['hierarchical', 'categorical'],
    minItems: 2,
    maxItems: 8,
    complexity: 1,
    renderAs: 'bar',
  },
};
