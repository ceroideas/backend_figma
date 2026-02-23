import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './MagicNumberChart.data';

export const meta: ChartMeta = {
  id: 'magicnumber',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Sales Efficiency',
  subtitle: 'SaaS magic number tracking quarterly sales efficiency',
  componentName: 'MagicNumberChart',
  getData: toExportRows,
  order: 249,
  tamboDescription: 'Tracks SaaS sales efficiency via the Magic Number metric (net new ARR / prior-quarter S&M spend) over quarterly periods, overlaying paired bars for ARR and S&M spend with a line showing the magic number trend and reference thresholds at 0.75 and 1.0.',
  tags: ['finance', 'saas'],
  recommendation: { intents: ['trend', 'progress'], shapes: ['timeseries', 'categorical'], minItems: 4, maxItems: 24, complexity: 2, renderAs: 'bar' },
};
