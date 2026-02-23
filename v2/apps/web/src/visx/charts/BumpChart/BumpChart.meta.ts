import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BumpChart.data';

export const meta: ChartMeta = {
  id: 'bump',
  category: 'bump-chart',
  comparison: ['time-series'],
  title: 'Team Rankings',
  subtitle: 'Bump chart showing ranking changes over 8 months',
  componentName: 'BumpChart',
  getData: toExportRows,
  order: 32,
  tamboDescription: 'Visualizes ranking changes over time for multiple entities, showing how positions shift across periods — ideal for comparing competitive standings, survey rankings, or league tables',
  recommendation: {
    intents: ['ranking', 'trend'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 3,
    maxItems: 20,
    complexity: 2,
    renderAs: 'line',
  },
};
