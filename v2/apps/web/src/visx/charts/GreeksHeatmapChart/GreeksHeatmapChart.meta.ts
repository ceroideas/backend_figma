import type { ChartMeta } from '@core/types';
import { toExportRows } from './GreeksHeatmapChart.data';

export const meta: ChartMeta = {
  id: 'greeksheatmap',
  category: 'heatmap',
  comparison: ['correlation'],
  title: 'Options Delta Surface',
  subtitle: 'Delta values across strike prices and expiration dates',
  componentName: 'GreeksHeatmapChart',
  getData: toExportRows,
  order: 248,
  tags: ['finance', 'derivatives'],
  tamboDescription: 'Visualizes options delta values as a heatmap across strike prices (columns) and expiration dates (rows), with a diverging color scale from out-of-the-money to in-the-money. Ideal for analyzing how option sensitivity changes across the strike-expiration surface, with ATM strike highlighting.',
  recommendation: { intents: ['relationship', 'compare'], shapes: ['matrix'], minItems: 9, maxItems: 200, complexity: 3, renderAs: 'bar' },
};
