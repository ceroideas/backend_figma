import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ViolinChart.data';

export const meta: ChartMeta = {
  id: 'violin',
  category: 'density-plot',
  comparison: ['frequency'],
  title: 'Salary Distributions',
  subtitle: 'Violin chart showing kernel density distributions by department',
  componentName: 'ViolinChart',
  getData: toExportRows,
  order: 37,
  tamboDescription: 'Visualizes the probability density of numeric values across categories using mirrored kernel density curves, with quartile dots and median lines for statistical summary. Works with grouped numeric data (category + values array). Ideal for comparing distributions across departments, groups, or conditions — shows shape, spread, and skewness simultaneously.',
  recommendation: {
    intents: ['distribution', 'compare'],
    shapes: ['distribution', 'multi-series'],
    minItems: 10,
    maxItems: 500,
    complexity: 3,
    renderAs: 'histogram',
  },
};
