import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './UnitChart.data';

export const meta: ChartMeta = {
  id: 'unitchart',
  category: 'unit-chart',
  comparison: ['component', 'item'],
  title: 'Energy Mix by Source',
  subtitle: 'ISOTYPE-style unit chart with one square per unit of capacity',
  componentName: 'UnitChart',
  getData: toExportRows,
  order: 83,
  tamboDescription: 'Displays categorical counts as rows of individual unit squares (ISOTYPE-style pictorial bar chart). Each square represents one item, making it easy to compare small integer quantities across categories like energy sources, survey responses, or inventory items.',
  recommendation: {
    intents: ['compare', 'composition'],
    shapes: ['categorical'],
    minItems: 2,
    maxItems: 10,
    complexity: 1,
    renderAs: 'bar',
  },
};
