import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ValueChain.data';

export const meta: ChartMeta = {
  id: 'valuechain',
  category: 'organogram',
  comparison: ['hierarchy', 'component'],
  title: 'Value Chain',
  subtitle: "Porter's value chain showing primary and support activity contributions",
  componentName: 'ValueChain',
  getData: toExportRows,
  order: 83,
  tamboDescription: 'Visualizes Porter\'s Value Chain framework with primary activities shown as chevron arrows along the bottom and support activities as horizontal bars across the top, with a margin indicator on the right. Ideal for strategic analysis of how different business functions contribute to overall value creation.',
  recommendation: {
    intents: ['flow', 'composition'],
    shapes: ['categorical'],
    minItems: 3,
    maxItems: 15,
    complexity: 3,
    renderAs: 'bar',
  },
};
