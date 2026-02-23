import type { ChartMeta } from '@core/types';
import { toExportRows } from './LossCurveChart.data';

export const meta: ChartMeta = {
  id: 'losscurve',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Training Loss Curves',
  subtitle: 'Training and validation loss convergence over epochs',
  componentName: 'LossCurveChart',
  getData: toExportRows,
  order: 179,
  reviewed: false,
  tamboDescription: 'Dual line chart tracking training and validation loss over epochs with overfitting gap visualization',
  recommendation: {
    intents: ['trend', 'deviation'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 10,
    maxItems: 500,
    complexity: 2,
    renderAs: 'line',
  },
};
