import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './VennDiagram.data';

export const meta: ChartMeta = {
  id: 'venn',
  category: 'venn-diagram',
  comparison: ['component', 'correlation'],
  title: 'Venn Diagram',
  subtitle: 'Set intersections showing overlap between user engagement channels',
  componentName: 'VennDiagram',
  getData: toExportRows,
  order: 94,
  tamboDescription: 'Visualizes overlapping relationships between two or three sets using intersecting circles, showing exclusive and shared membership counts for each region. Works with categorical set data where each region has a label and count. Ideal for comparing group membership, audience overlap, or feature commonality across categories.',
  recommendation: {
    intents: ['composition', 'compare'],
    shapes: ['categorical', 'proportions'],
    minItems: 2,
    maxItems: 7,
    complexity: 2,
    renderAs: 'donut',
  },
};
