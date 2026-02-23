import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './StreamGraph.data';

export const meta: ChartMeta = {
  id: 'stream',
  category: 'streamgraph',
  comparison: ['time-series', 'component'],
  title: 'Genre Popularity',
  subtitle: 'Stream graph showing music genre trends over a decade',
  componentName: 'StreamGraph',
  getData: toExportRows,
  order: 16,
  tamboDescription: 'Visualizes how the relative proportions of multiple categories change over time using flowing, stacked areas centered around a baseline. Ideal for showing evolving composition trends in multi-series temporal data such as genre popularity or market share.',
  recommendation: {
    intents: ['trend', 'composition'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 5,
    maxItems: 50,
    complexity: 3,
    renderAs: 'area',
  },
};
