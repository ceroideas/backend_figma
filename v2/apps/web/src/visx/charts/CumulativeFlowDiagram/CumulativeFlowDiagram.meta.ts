import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CumulativeFlowDiagram.data';

export const meta: ChartMeta = {
  id: 'cumulativeflow',
  category: 'stacked-area-chart',
  comparison: ['time-series', 'component'],
  title: 'Cumulative Flow Diagram',
  subtitle: 'Work item distribution across workflow states over time',
  componentName: 'CumulativeFlowDiagram',
  getData: toExportRows,
  order: 173,
  reviewed: false,
  tamboDescription: 'Cumulative flow diagram showing work items distributed across workflow states as stacked areas over time',
  recommendation: {
    intents: ['trend', 'composition'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 10,
    maxItems: 200,
    complexity: 3,
    renderAs: 'area',
  },
};
