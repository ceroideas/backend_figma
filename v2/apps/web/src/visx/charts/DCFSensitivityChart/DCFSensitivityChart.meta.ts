import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DCFSensitivityChart.data';

export const meta: ChartMeta = {
  id: 'dcftable',
  category: 'heatmap',
  comparison: ['correlation'],
  title: 'DCF Valuation Sensitivity',
  subtitle: 'Enterprise value sensitivity to discount rate and terminal growth',
  componentName: 'DCFSensitivityChart',
  getData: toExportRows,
  order: 211,
  tags: ['finance', 'valuation'],
  tamboDescription: 'Displays a color-coded sensitivity matrix showing how enterprise valuation changes across different WACC (discount rate) and terminal growth rate assumptions, ideal for DCF analysis and financial modeling scenarios',
  recommendation: {
    intents: ['compare', 'relationship'],
    shapes: ['matrix'],
    minItems: 4,
    maxItems: 50,
    complexity: 3,
    renderAs: 'bar',
  },
};
