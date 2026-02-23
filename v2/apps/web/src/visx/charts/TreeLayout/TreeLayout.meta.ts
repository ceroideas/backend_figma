import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './TreeLayout.data';

export const meta: ChartMeta = {
  id: 'treelayout',
  category: 'organogram',
  comparison: ['hierarchy'],
  title: 'Organisation Hierarchy',
  subtitle: 'Tree layout with Reingold-Tilford style top-down positioning',
  componentName: 'TreeLayout',
  getData: toExportRows,
  order: 80,
  tamboDescription: 'Displays hierarchical relationships as a top-down tree with nodes connected by curved links, ideal for visualising organisational structures, reporting chains, and parent-child data with multiple levels of depth.',
  recommendation: {
    intents: ['composition'],
    shapes: ['hierarchical'],
    minItems: 3,
    maxItems: 50,
    complexity: 2,
    renderAs: 'treemap',
  },
};
