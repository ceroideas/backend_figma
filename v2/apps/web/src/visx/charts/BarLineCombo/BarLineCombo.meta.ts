import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BarLineCombo.data';

export const meta: ChartMeta = {
  id: 'barline',
  category: 'bar-chart',
  comparison: ['item', 'time-series'],
  title: 'Revenue & Growth',
  subtitle: 'Dual-axis bar + line combo showing revenue bars with growth rate overlay',
  componentName: 'BarLineCombo',
  tamboDescription: 'Dual-axis bar + line combo chart that overlays revenue bars with a year-over-year growth rate line, ideal for comparing an absolute metric alongside its rate of change over categorical time periods',
  getData: toExportRows,
  order: 57,
  recommendation: {
    intents: ['compare', 'trend'],
    shapes: ['categorical', 'timeseries'],
    minItems: 3,
    maxItems: 15,
    complexity: 2,
    renderAs: 'bar',
  },
};
