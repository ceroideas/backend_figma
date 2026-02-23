import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ForceGraph.data';

export const meta: ChartMeta = {
  id: 'forcegraph',
  category: 'force-directed-graph',
  comparison: ['network'],
  title: 'Force Graph',
  subtitle: 'Physics-based network layout showing social connections between people',
  componentName: 'ForceGraph',
  getData: toExportRows,
  order: 95,
  recommendation: { intents: ['relationship', 'flow'], shapes: ['flow', 'matrix'], minItems: 3, maxItems: 50, complexity: 3, renderAs: 'scatter' },
  tamboDescription: 'Visualizes network relationships and connections between entities using a force-directed node-link layout. Nodes represent entities grouped by category, with edges showing connections between them. Ideal for social networks, organizational relationships, citation networks, and any data where the pattern of connections matters more than precise positioning.',
};
