import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SunburstChart.data';

export const meta: ChartMeta = {
  id: 'sunburst',
  category: 'treemap',
  comparison: ['component'],
  title: 'Organization Structure',
  subtitle: 'Sunburst chart showing hierarchical company structure',
  componentName: 'SunburstChart',
  tamboDescription: 'Visualizes hierarchical data as concentric rings radiating from a center, where each ring represents a level in the hierarchy and arc size encodes value. Ideal for showing part-to-whole relationships in nested structures like organizational trees, file systems, or budget breakdowns.',
  getData: toExportRows,
  order: 28,
  recommendation: {
    intents: ['composition'],
    shapes: ['hierarchical'],
    minItems: 3,
    maxItems: 40,
    complexity: 3,
    renderAs: 'treemap',
  },
};
