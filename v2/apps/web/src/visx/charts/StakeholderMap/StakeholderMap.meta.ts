import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './StakeholderMap.data';

export const meta: ChartMeta = {
  id: 'stakeholdermap',
  category: 'scatter-plot',
  comparison: ['network'],
  title: 'Stakeholder Analysis',
  subtitle: 'Power vs interest map for strategic stakeholder management',
  componentName: 'StakeholderMap',
  getData: toExportRows,
  order: 86,
  tamboDescription: 'Plots entities on a power-versus-interest grid divided into four quadrants (Manage Closely, Keep Satisfied, Keep Informed, Monitor). Works with data containing a name, a power score, and an interest score for each stakeholder. Use it to prioritize engagement strategies by visualizing which stakeholders have the most influence and interest in a project or initiative.',
  recommendation: {
    intents: ['relationship', 'compare'],
    shapes: ['xy', 'categorical'],
    minItems: 2,
    maxItems: 20,
    complexity: 3,
    renderAs: 'scatter',
  },
};
