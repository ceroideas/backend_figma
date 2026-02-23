import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './TornadoChart.data';

export const meta: ChartMeta = {
  id: 'tornado',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'NPV Sensitivity Analysis',
  subtitle: 'Tornado chart showing variable impact on net present value',
  componentName: 'TornadoChart',
  getData: toExportRows,
  order: 200,
  tags: ['finance'],
  tamboDescription: 'Visualizes sensitivity analysis by showing how each input variable affects an outcome (e.g., NPV). Horizontal bars extend left (negative) and right (positive) from a center baseline, sorted by total impact. Ideal for identifying which assumptions drive the most uncertainty in financial models.',
  recommendation: {
    intents: ['compare', 'deviation'],
    shapes: ['categorical', 'range'],
    minItems: 3,
    maxItems: 15,
    complexity: 2,
    renderAs: 'horizontalbar',
  },
};
