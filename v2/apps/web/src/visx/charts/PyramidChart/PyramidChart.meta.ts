import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './PyramidChart.data';

export const meta: ChartMeta = {
  id: 'pyramid',
  category: 'pyramid-chart',
  comparison: ['component', 'item'],
  title: 'Population Pyramid',
  subtitle: 'Back-to-back horizontal bars showing age distribution by gender',
  componentName: 'PyramidChart',
  getData: toExportRows,
  tamboDescription: 'Visualizes two opposing quantities by category using mirrored horizontal bars, ideal for comparing demographic distributions such as age-by-gender population breakdowns or any paired categorical data where symmetry reveals balance or imbalance.',
  order: 34,
  recommendation: {
    intents: ['composition', 'ranking'],
    shapes: ['categorical'],
    minItems: 3,
    maxItems: 10,
    complexity: 2,
    renderAs: 'horizontalbar',
  },
};
