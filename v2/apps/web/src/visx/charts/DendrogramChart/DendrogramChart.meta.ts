import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DendrogramChart.data';

export const meta: ChartMeta = {
  id: 'dendrogram',
  category: 'organogram',
  comparison: ['hierarchy'],
  title: 'Tech Skills Taxonomy',
  subtitle: 'Dendrogram showing hierarchical clustering of software engineering skills',
  componentName: 'DendrogramChart',
  getData: toExportRows,
  order: 59,
  recommendation: { intents: ['composition'], shapes: ['hierarchical'], minItems: 3, maxItems: 40, complexity: 3, renderAs: 'treemap' },
  tamboDescription: 'Visualizes hierarchical tree structures as a branching dendrogram with connected nodes, ideal for showing taxonomies, classification systems, and nested category relationships',
};
