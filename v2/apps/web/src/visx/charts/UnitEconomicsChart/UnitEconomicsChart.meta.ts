import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './UnitEconomicsChart.data';

export const meta: ChartMeta = {
  id: 'uniteconomics',
  category: 'bar-chart',
  comparison: ['component'],
  title: 'Unit Economics',
  subtitle: 'Customer lifetime value vs acquisition cost comparison',
  componentName: 'UnitEconomicsChart',
  tamboDescription: 'Compares Customer Lifetime Value (LTV) against Customer Acquisition Cost (CAC) using stacked bar segments, with key SaaS metrics like ARPU, gross margin, payback period, and LTV:CAC ratio displayed alongside. Ideal for unit economics analysis in subscription businesses.',
  getData: toExportRows,
  order: 237,
  tags: ['finance', 'saas'],
  recommendation: {
    intents: ['composition', 'compare'],
    shapes: ['categorical'],
    minItems: 3,
    maxItems: 12,
    complexity: 2,
    renderAs: 'bar',
  },
};
