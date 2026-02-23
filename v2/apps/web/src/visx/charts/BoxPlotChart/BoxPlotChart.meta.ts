import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BoxPlotChart.data';

export const meta: ChartMeta = {
  id: 'boxplot',
  category: 'box-plot',
  comparison: ['frequency'],
  title: 'Salary Distributions',
  subtitle: 'Box plot showing salary ranges by job role',
  componentName: 'BoxPlotChart',
  getData: toExportRows,
  order: 20,
  tamboDescription: 'Visualizes statistical distributions across categories using five-number summaries (min, Q1, median, Q3, max) with outlier points, ideal for comparing spread and skew of salary or performance data across job roles or groups',
  recommendation: {
    intents: ['distribution', 'compare'],
    shapes: ['distribution', 'multi-series'],
    minItems: 5,
    maxItems: 200,
    complexity: 2,
    renderAs: 'bar',
  },
};
