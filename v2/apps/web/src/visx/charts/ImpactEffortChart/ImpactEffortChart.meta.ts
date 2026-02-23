import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ImpactEffortChart.data';

export const meta: ChartMeta = {
  id: 'impacteffort',
  category: 'scatter-plot',
  comparison: ['framework'],
  title: 'Initiative Prioritization',
  subtitle: 'Impact vs effort matrix for strategic initiatives',
  componentName: 'ImpactEffortChart',
  getData: toExportRows,
  tamboDescription: 'Plots initiatives on a 2D matrix with impact (y-axis) vs effort (x-axis), sized by budget. Four quadrants — Quick Wins, Major Projects, Fill-Ins, Avoid — help prioritize strategic projects by balancing expected value against resource cost.',
  tags: ['strategy', 'consulting'],
  order: 219,
  recommendation: { intents: ['compare', 'relationship'], shapes: ['xy', 'categorical'], minItems: 3, maxItems: 25, complexity: 2, renderAs: 'scatter' },
};
