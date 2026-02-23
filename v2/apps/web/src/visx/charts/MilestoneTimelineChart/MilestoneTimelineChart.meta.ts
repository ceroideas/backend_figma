import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './MilestoneTimelineChart.data';

export const meta: ChartMeta = {
  id: 'milestone',
  category: 'timeline',
  comparison: ['time-series'],
  title: 'Project Milestones',
  subtitle: 'Key deliverables and timeline for strategic initiative',
  componentName: 'MilestoneTimelineChart',
  getData: toExportRows,
  order: 242,
  tamboDescription: 'Visualizes project phases as horizontal time bands with diamond milestone markers along a timeline axis, ideal for tracking deliverables, deadlines, and progress across strategic initiatives.',
  tags: ['strategy', 'operations'],
  recommendation: {
    intents: ['progress', 'flow'],
    shapes: ['range', 'categorical'],
    minItems: 3,
    maxItems: 20,
    complexity: 2,
    renderAs: 'horizontalbar',
  },
};
