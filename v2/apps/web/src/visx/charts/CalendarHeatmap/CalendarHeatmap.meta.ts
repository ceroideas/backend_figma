import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './CalendarHeatmap.data';

export const meta: ChartMeta = {
  id: 'calendar',
  category: 'calendar',
  comparison: ['time-series'],
  title: 'Activity Calendar',
  subtitle: 'GitHub-style calendar heatmap showing daily activity over a year',
  componentName: 'CalendarHeatmap',
  getData: toExportRows,
  order: 43,
  tamboDescription: 'Visualizes daily activity intensity over a full year as a grid of color-coded cells arranged by week and day-of-week (GitHub contribution graph style). Works with date+value data where each row is a single day. Use it to spot seasonal patterns, streaks, gaps, and weekly rhythms in time-series activity data.',
  recommendation: {
    intents: ['trend', 'distribution'],
    shapes: ['timeseries'],
    minItems: 30,
    maxItems: 365,
    complexity: 3,
    renderAs: 'bar',
  },
};
