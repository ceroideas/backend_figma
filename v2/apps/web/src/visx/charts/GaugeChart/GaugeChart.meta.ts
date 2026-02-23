import type { ChartMeta } from '@core/types';
import { toExportRows } from './GaugeChart.data';

export const meta: ChartMeta = {
  id: 'gauge',
  category: 'donut-chart',
  comparison: ['component'],
  title: 'Performance Score',
  subtitle: 'Gauge chart with colored zones and needle indicator',
  componentName: 'GaugeChart',
  getData: toExportRows,
  order: 23,
  tamboDescription: 'Displays a single numeric value on a semicircular dial with colored threshold zones (poor, fair, good) and a needle indicator. Ideal for showing KPI scores, performance metrics, or health indicators against defined target ranges — like a speedometer for business data.',
  recommendation: { intents: ['progress'], shapes: ['distribution', 'categorical'], minItems: 1, maxItems: 5, complexity: 1, renderAs: 'donut' },
};
