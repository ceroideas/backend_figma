import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SynergyBridgeChart.data';

export const meta: ChartMeta = {
  id: 'synergybridge',
  category: 'bar-chart',
  comparison: ['component'],
  title: 'Value Creation Bridge',
  subtitle: 'Standalone to combined enterprise value with synergies',
  componentName: 'SynergyBridgeChart',
  getData: toExportRows,
  tamboDescription: 'A waterfall-style bridge chart showing how standalone enterprise values combine with cost synergies, revenue synergies, and integration costs to arrive at a combined enterprise value. Ideal for M&A deal analysis and value creation breakdowns.',
  order: 229,
  tags: ['finance', 'deal'],
  recommendation: {
    intents: ['composition', 'deviation'],
    shapes: ['categorical'],
    minItems: 3,
    maxItems: 15,
    complexity: 2,
    renderAs: 'waterfall',
  },
};
