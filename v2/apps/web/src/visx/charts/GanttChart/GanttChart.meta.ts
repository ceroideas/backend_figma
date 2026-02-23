import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './GanttChart.data';
import { resolver } from './GanttChart.resolver';

export const meta: ChartMeta = {
  id: 'gantt',
  category: 'gantt-chart',
  comparison: ['time-series'],
  title: 'Project Timeline',
  subtitle: 'Gantt chart showing task durations across project phases',
  componentName: 'GanttChart',
  getData: toExportRows,
  tamboDescription: 'Visualizes project schedules as horizontal bars spanning start-to-end dates, grouped by phase. Each bar shows task duration and completion progress, with a vertical "Today" line for current-date reference. Ideal for project management timelines, sprint planning, and tracking task dependencies across multiple workstreams.',
  order: 46,
  recommendation: { intents: ['progress', 'flow'], shapes: ['range'], minItems: 2, maxItems: 30, complexity: 3, renderAs: 'horizontalbar' },
  resolver,
};
