import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './IcicleChart.data';

export const meta: ChartMeta = {
  id: 'icicle',
  category: 'treemap',
  comparison: ['component'],
  title: 'Budget Breakdown',
  subtitle: 'Icicle chart showing hierarchical budget allocation as nested rectangles',
  componentName: 'IcicleChart',
  getData: toExportRows,
  order: 47,
  tamboDescription: 'Visualizes hierarchical data as nested horizontal rectangles partitioned top-to-bottom by depth level. Each level subdivides its parent proportionally by value, making it ideal for showing budget breakdowns, organizational structures, file system sizes, or any tree-structured data where you want to see both the hierarchy and relative magnitudes at each level.',
  recommendation: { intents: ['composition'], shapes: ['hierarchical'], minItems: 3, maxItems: 40, complexity: 3, renderAs: 'treemap' },
};
