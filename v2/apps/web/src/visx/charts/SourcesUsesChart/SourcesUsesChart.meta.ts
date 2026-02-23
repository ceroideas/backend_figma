import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SourcesUsesChart.data';

export const meta: ChartMeta = {
  id: 'sourcesuses',
  category: 'stacked-bar-chart',
  comparison: ['component'],
  title: 'Deal Financing',
  subtitle: 'Sources and uses of funds for the acquisition',
  componentName: 'SourcesUsesChart',
  getData: toExportRows,
  order: 228,
  tags: ['finance', 'deal'],
  tamboDescription: 'Compares sources and uses of funds in a financing transaction as two stacked bar columns, showing how capital raised (debt and equity) maps to its deployment (purchase price, fees, etc.). Ideal for M&A deal summaries and LBO funding breakdowns.',
  recommendation: {
    intents: ['composition', 'compare'],
    shapes: ['categorical', 'proportions'],
    minItems: 2,
    maxItems: 12,
    complexity: 2,
    renderAs: 'bar',
  },
};
