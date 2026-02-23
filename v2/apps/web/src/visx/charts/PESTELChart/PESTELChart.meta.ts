import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './PESTELChart.data';

export const meta: ChartMeta = {
  id: 'pestel',
  category: 'radar-chart',
  comparison: ['framework'],
  title: 'External Environment',
  subtitle: 'PESTEL analysis of macro-environmental factors',
  componentName: 'PESTELChart',
  getData: toExportRows,
  tamboDescription: 'Visualizes a PESTEL macro-environmental analysis as horizontal impact bars across six dimensions (Political, Economic, Social, Technological, Environmental, Legal). Each bar is color-coded by risk severity with sub-factor annotations and risk ratings. Ideal for strategic planning, external environment scanning, and comparing the relative impact of macro-level factors on a business or market.',
  tags: ['strategy', 'consulting'],
  order: 218,
  recommendation: {
    intents: ['compare', 'composition'],
    shapes: ['categorical'],
    minItems: 6,
    maxItems: 30,
    complexity: 3,
    renderAs: 'radar',
  },
};
