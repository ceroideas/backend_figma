import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './MergerConsequencesChart.data';

export const meta: ChartMeta = {
  id: 'mergerconsequences',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'Merger Consequences',
  subtitle: 'Pro forma financial impact comparison',
  componentName: 'MergerConsequencesChart',
  getData: toExportRows,
  order: 232,
  tags: ['finance', 'deal'],
  tamboDescription: 'Compares acquirer standalone vs pro forma financial metrics side by side after a merger or acquisition, showing percentage change between pre-deal and post-deal values for metrics like revenue, EBITDA, EPS, leverage, ROE, and dividends — ideal for M&A deal impact analysis and accretion/dilution assessment',
  recommendation: {
    intents: ['compare', 'deviation'],
    shapes: ['categorical', 'multi-series'],
    minItems: 3,
    maxItems: 15,
    complexity: 3,
    renderAs: 'bar',
  },
};
