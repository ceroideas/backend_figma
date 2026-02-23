import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ChordDiagram.data';

export const meta: ChartMeta = {
  id: 'chord',
  category: 'chord-diagram',
  comparison: ['flow'],
  title: 'Department Flows',
  subtitle: 'Chord diagram showing collaboration flows between departments',
  componentName: 'ChordDiagram',
  getData: toExportRows,
  order: 54,
  tamboDescription: 'Visualizes bidirectional flow relationships between entities as a circular layout with arcs and connecting ribbons, ideal for showing inter-departmental collaboration, trade flows, or migration patterns between 3-20 categories',
  recommendation: {
    intents: ['flow', 'relationship'],
    shapes: ['flow', 'matrix'],
    minItems: 3,
    maxItems: 20,
    complexity: 3,
    renderAs: 'donut',
  },
};
