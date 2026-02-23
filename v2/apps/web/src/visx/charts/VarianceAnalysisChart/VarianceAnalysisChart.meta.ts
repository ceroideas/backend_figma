import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './VarianceAnalysisChart.data';

export const meta: ChartMeta = {
  id: 'varianceanalysis',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'Budget Variance',
  subtitle: 'Actual vs budget comparison with variance indicators',
  componentName: 'VarianceAnalysisChart',
  getData: toExportRows,
  order: 241,
  tags: ['finance', 'analytics'],
  tamboDescription: 'Compares budget vs actual values across financial categories with variance indicators, showing whether each line item is favorable or unfavorable — ideal for budget performance reviews and financial planning dashboards',
  recommendation: {
    intents: ['deviation', 'compare'],
    shapes: ['categorical'],
    minItems: 3,
    maxItems: 20,
    complexity: 2,
    renderAs: 'bar',
  },
};
