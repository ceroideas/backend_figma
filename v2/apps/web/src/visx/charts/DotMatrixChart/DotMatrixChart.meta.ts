import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DotMatrixChart.data';

export const meta: ChartMeta = {
  id: 'dotmatrix',
  category: 'square-pie-chart',
  comparison: ['component'],
  title: 'Clinical Trial Outcomes',
  subtitle: 'Dot matrix chart showing 100 patient outcomes as colored dots',
  componentName: 'DotMatrixChart',
  getData: toExportRows,
  order: 52,
  recommendation: { intents: ['composition', 'compare'], shapes: ['categorical', 'proportions'], minItems: 2, maxItems: 20, complexity: 2, renderAs: 'scatter' },
  tamboDescription: 'Visualizes proportional composition as a 10×10 grid of colored dots where each dot represents 1% of the total, ideal for showing part-to-whole relationships in a visually intuitive way (e.g., clinical trial outcomes, survey results, population breakdowns)',
};
