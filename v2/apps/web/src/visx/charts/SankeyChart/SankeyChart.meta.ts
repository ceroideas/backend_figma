import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SankeyChart.data';
import { resolver } from './SankeyChart.resolver';

export const meta: ChartMeta = {
  id: 'sankey',
  category: 'sankey-diagram',
  comparison: ['flow'],
  title: 'User Journey',
  subtitle: 'Sankey diagram showing website traffic flow from sources to outcomes',
  componentName: 'SankeyChart',
  getData: toExportRows,
  order: 60,
  tamboDescription: 'Visualizes flow of quantities between stages in a process using proportional ribbons, ideal for showing how values split and merge across categories such as user journeys, energy transfers, or budget allocations',
  recommendation: {
    intents: ['flow'],
    shapes: ['flow'],
    minItems: 3,
    maxItems: 30,
    complexity: 3,
    renderAs: 'bar',
  },
  resolver,
};
