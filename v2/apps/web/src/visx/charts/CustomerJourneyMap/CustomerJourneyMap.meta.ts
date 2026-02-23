import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CustomerJourneyMap.data';

export const meta: ChartMeta = {
  id: 'customerjourney',
  category: 'sankey-diagram',
  comparison: ['flow'],
  title: 'Customer Journey Map',
  subtitle: 'User flow through product touchpoints with drop-off visibility',
  componentName: 'CustomerJourneyMap',
  getData: toExportRows,
  order: 174,
  reviewed: false,
  tamboDescription: 'Customer journey map visualizing user flow through product touchpoints with drop-off rates between stages',
  recommendation: {
    intents: ['flow'],
    shapes: ['flow'],
    minItems: 3,
    maxItems: 50,
    complexity: 3,
    renderAs: 'bar',
  },
};
