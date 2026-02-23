import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './MarimekkoChart.data';

export const meta: ChartMeta = {
  id: 'marimekko',
  category: 'mosaic-plot',
  comparison: ['component', 'item'],
  title: 'Market Landscape',
  subtitle: 'Marimekko chart showing market share by region and company',
  componentName: 'MarimekkoChart',
  tamboDescription: 'Visualizes market share composition across regions using proportional-width columns (Marimekko/mosaic chart). Column width encodes total market size per region while stacked segments show company share within each region, ideal for comparing both absolute size and relative composition across categories.',
  getData: toExportRows,
  order: 41,
  recommendation: {
    intents: ['composition', 'compare'],
    shapes: ['categorical', 'multi-series'],
    minItems: 2,
    maxItems: 12,
    complexity: 3,
    renderAs: 'bar',
  },
};
