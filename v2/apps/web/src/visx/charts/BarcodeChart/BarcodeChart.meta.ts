import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BarcodeChart.data';

export const meta: ChartMeta = {
  id: 'barcode',
  category: 'barcode-chart',
  comparison: ['frequency'],
  title: 'Event Timestamps in 24 Hours',
  subtitle: 'Barcode strip chart with density-driven opacity',
  componentName: 'BarcodeChart',
  getData: toExportRows,
  tamboDescription: 'Visualizes the distribution of individual numeric values as vertical lines with density-driven opacity, ideal for showing event timestamps, transaction times, or any one-dimensional data where clustering patterns matter.',
  order: 84,
  recommendation: {
    intents: ['distribution'],
    shapes: ['distribution'],
    minItems: 10,
    maxItems: 500,
    complexity: 1,
    renderAs: 'histogram',
  },
};
