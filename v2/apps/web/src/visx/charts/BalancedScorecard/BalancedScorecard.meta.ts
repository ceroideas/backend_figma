import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BalancedScorecard.data';

export const meta: ChartMeta = {
  id: 'balancedscorecard',
  category: 'scatter-plot',
  comparison: ['hierarchy'],
  title: 'Balanced Scorecard',
  subtitle: 'Four-perspective KPI dashboard comparing actual vs target performance',
  componentName: 'BalancedScorecard',
  getData: toExportRows,
  tamboDescription: 'Visualizes KPI performance across four strategic perspectives (Financial, Customer, Internal Process, Learning & Growth) in a 2×2 quadrant layout with horizontal bars showing actual vs target values and color-coded status badges, ideal for balanced scorecard management dashboards',
  order: 89,
  recommendation: {
    intents: ['progress', 'compare'],
    shapes: ['categorical'],
    minItems: 4,
    maxItems: 20,
    complexity: 4,
    renderAs: 'radar',
  },
};
