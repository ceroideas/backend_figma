import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './NetworkGraph.data';

export const meta: ChartMeta = {
  id: 'network',
  category: 'network-graph',
  comparison: ['network'],
  title: 'Team Network',
  subtitle: 'Network graph showing collaboration connections between team members',
  componentName: 'NetworkGraph',
  getData: toExportRows,
  tamboDescription: 'Visualizes relationships and connections between entities as a node-link graph, ideal for showing collaboration patterns, social networks, or dependency maps where nodes represent people or entities and weighted edges show the strength of their connections',
  order: 65,
  recommendation: {
    intents: ['relationship', 'flow'],
    shapes: ['flow', 'matrix'],
    minItems: 3,
    maxItems: 50,
    complexity: 3,
    renderAs: 'scatter',
  },
};
