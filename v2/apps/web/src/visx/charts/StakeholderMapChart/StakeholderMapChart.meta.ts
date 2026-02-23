import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './StakeholderMapChart.data';

export const meta: ChartMeta = {
  id: 'stakeholdermapchrt',
  category: 'scatter-plot',
  comparison: ['network'],
  title: 'Stakeholder Analysis',
  subtitle: 'Power vs interest matrix for key stakeholders',
  componentName: 'StakeholderMapChart',
  getData: toExportRows,
  order: 233,
  tags: ['strategy', 'consulting'],
  tamboDescription: 'Plots stakeholders on a power-vs-interest quadrant grid with bubble size encoding influence. Works with name, power score, interest score, and influence data. Use for prioritizing stakeholder engagement strategy and identifying which stakeholders to manage closely, keep satisfied, keep informed, or monitor.',
  recommendation: {
    intents: ['relationship', 'compare'],
    shapes: ['xy', 'categorical'],
    minItems: 2,
    maxItems: 20,
    complexity: 3,
    renderAs: 'scatter',
  },
};
