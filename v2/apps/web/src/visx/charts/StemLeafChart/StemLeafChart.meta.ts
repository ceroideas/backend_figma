import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './StemLeafChart.data';

export const meta: ChartMeta = {
  id: 'stemleaf',
  category: 'histogram',
  comparison: ['frequency'],
  title: 'Test Score Distribution',
  subtitle: 'Stem-and-leaf display showing score distribution by tens digit',
  componentName: 'StemLeafChart',
  getData: toExportRows,
  order: 96,
  tamboDescription: 'Stem-and-leaf plot rendered as an SVG text grid, showing data distribution with individual value visibility',
  recommendation: {
    intents: ['distribution'],
    shapes: ['distribution'],
    minItems: 5,
    maxItems: 50,
    complexity: 2,
    renderAs: 'bar',
  },
};
