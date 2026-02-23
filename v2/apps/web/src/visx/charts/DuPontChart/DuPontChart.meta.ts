import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DuPontChart.data';

export const meta: ChartMeta = {
  id: 'dupont',
  category: 'organogram',
  comparison: ['hierarchy', 'component'],
  title: 'DuPont ROE Decomposition',
  subtitle: 'Return on equity broken down into margin, turnover and leverage',
  componentName: 'DuPontChart',
  getData: toExportRows,
  order: 212,
  tags: ['finance', 'corporate'],
  tamboDescription: 'Visualizes DuPont analysis by decomposing Return on Equity (ROE) into a tree of financial ratios — ROA, Equity Multiplier, Net Margin, and Asset Turnover — connected by curved links showing how each component contributes to the overall metric. Ideal for corporate finance breakdowns and financial ratio analysis.',
  recommendation: { intents: ['composition', 'compare'], shapes: ['categorical', 'hierarchical'], minItems: 3, maxItems: 12, complexity: 3, renderAs: 'treemap' },
};
