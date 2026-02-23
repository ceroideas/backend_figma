import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './PictogramChart.data';

export const meta: ChartMeta = {
  id: 'pictogram',
  category: 'pictogram',
  comparison: ['item', 'component'],
  title: 'Workforce Composition',
  subtitle: 'Pictogram chart showing proportions using person icons',
  componentName: 'PictogramChart',
  getData: toExportRows,
  order: 70,
  tamboDescription: 'Visualizes part-to-whole proportions using rows of person-shaped icons, where filled icons represent the active count and unfilled icons represent the remainder out of a fixed total. Each row is a category with a label, icon strip, and percentage. Ideal for workforce demographics, survey completion rates, or any comparison of categorical proportions where a human-relatable visual metaphor is more engaging than a bar or donut chart.',
  recommendation: {
    intents: ['compare', 'composition'],
    shapes: ['categorical'],
    minItems: 2,
    maxItems: 10,
    complexity: 2,
    renderAs: 'bar',
  },
};
