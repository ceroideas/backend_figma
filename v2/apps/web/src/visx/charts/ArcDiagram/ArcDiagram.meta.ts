import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ArcDiagram.data';

export const meta: ChartMeta = {
  id: 'arcdiagram',
  category: 'chord-diagram',
  comparison: ['flow'],
  title: 'Team Collaboration',
  subtitle: 'Arc diagram showing collaboration links between team members',
  componentName: 'ArcDiagram',
  getData: toExportRows,
  tamboDescription: 'Visualizes network relationships as semicircular arcs above a horizontal baseline, ideal for showing collaboration patterns, communication links, or co-occurrence connections between entities in a group.',
  order: 45,
  recommendation: {
    intents: ['relationship', 'flow'],
    shapes: ['flow', 'matrix'],
    minItems: 3,
    maxItems: 30,
    complexity: 3,
    renderAs: 'scatter',
  },
};
