import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CapitalStructureChart.data';

export const meta: ChartMeta = {
  id: 'capitalstructure',
  category: 'stacked-bar-chart',
  comparison: ['component'],
  title: 'Capital Structure Evolution',
  subtitle: 'Debt and equity composition over five years',
  componentName: 'CapitalStructureChart',
  getData: toExportRows,
  order: 227,
  tags: ['finance', 'corporate'],
  tamboDescription: 'Visualizes the evolution of a company\'s capital structure over time as stacked bars (senior debt, subordinated debt, preferred equity, common equity) with an overlaid debt-to-equity ratio line. Ideal for analyzing leverage trends, financing mix changes, and deleveraging trajectories in corporate finance.',
  recommendation: {
    intents: ['composition', 'compare'],
    shapes: ['categorical', 'proportions'],
    minItems: 2,
    maxItems: 10,
    complexity: 2,
    renderAs: 'bar',
  },
};
