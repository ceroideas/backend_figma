import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './AttributionWaterfall.data';

export const meta: ChartMeta = {
  id: 'attributionwaterfall',
  category: 'bar-chart',
  comparison: ['item', 'component'],
  title: 'Attribution Waterfall',
  subtitle: 'Marketing channel contribution to total conversions as a cumulative waterfall',
  componentName: 'AttributionWaterfall',
  getData: toExportRows,
  order: 177,
  reviewed: false,
  tamboDescription: 'Marketing attribution waterfall showing channel contributions to total conversions with positive and negative impacts',
  recommendation: {
    intents: ['compare', 'composition'],
    shapes: ['categorical'],
    minItems: 4,
    maxItems: 15,
    complexity: 2,
    renderAs: 'waterfall',
  },
};
