import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './LBOReturnsChart.data';

export const meta: ChartMeta = {
  id: 'lboreturns',
  category: 'bar-chart',
  comparison: ['item', 'component'],
  title: 'LBO Returns Analysis',
  subtitle: 'IRR decomposition by value creation lever',
  componentName: 'LBOReturnsChart',
  getData: toExportRows,
  tamboDescription: 'Visualizes leveraged buyout (LBO) returns as a waterfall chart decomposing equity value creation into its component drivers — entry multiple, EBITDA growth, margin expansion, debt paydown, and multiple expansion — with computed IRR and MOIC annotations. Ideal for private equity deal analysis and investment committee presentations.',
  order: 226,
  tags: ['finance', 'valuation'],
  recommendation: { intents: ['compare', 'trend'], shapes: ['categorical', 'multi-series'], minItems: 3, maxItems: 15, complexity: 3, renderAs: 'bar' },
};
