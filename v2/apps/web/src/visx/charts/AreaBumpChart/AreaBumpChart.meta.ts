import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './AreaBumpChart.data';

export const meta: ChartMeta = {
  id: 'areabump',
  category: 'area-chart',
  comparison: ['time-series'],
  title: 'Streaming Rankings',
  subtitle: 'Area bump chart showing streaming platform ranking changes as ribbons',
  componentName: 'AreaBumpChart',
  getData: toExportRows,
  tamboDescription: 'Visualizes ranking changes over time using flowing ribbons that shift vertically as entities swap positions, ideal for comparing competitive standings of streaming platforms, sports teams, or product lines across sequential periods',
  order: 55,
  recommendation: {
    intents: ['ranking', 'trend'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 3,
    maxItems: 20,
    complexity: 3,
    renderAs: 'area',
  },
};
