import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DealTimelineChart.data';

export const meta: ChartMeta = {
  id: 'dealtimeline',
  category: 'gantt-chart',
  comparison: ['time-series'],
  title: 'Transaction Timeline',
  subtitle: 'Key milestones and workstreams for the acquisition process',
  componentName: 'DealTimelineChart',
  getData: toExportRows,
  order: 231,
  tags: ['finance', 'deal'],
  tamboDescription: 'Visualizes M&A deal timelines with horizontal bars for workstreams (due diligence, regulatory, financing) and diamond milestones, showing overlapping phases and current progress against a week-based timeline',
  recommendation: {
    intents: ['progress', 'flow'],
    shapes: ['range', 'categorical'],
    minItems: 3,
    maxItems: 20,
    complexity: 2,
    renderAs: 'horizontalbar',
  },
};
