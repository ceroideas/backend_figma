import type { ChartMeta } from '@core/types';
import { toExportRows } from './CalibrationPlot.data';

export const meta: ChartMeta = {
  id: 'calibrationplot',
  category: 'scatter-plot',
  comparison: ['correlation'],
  title: 'Calibration Plot',
  subtitle: 'Predicted probability vs observed frequency with perfect calibration reference',
  componentName: 'CalibrationPlot',
  getData: toExportRows,
  order: 182,
  reviewed: false,
  tamboDescription: 'Reliability diagram comparing predicted probabilities against observed frequencies with diagonal reference line and sized circles',
  recommendation: {
    intents: ['relationship', 'deviation'],
    shapes: ['xy', 'multi-series'],
    minItems: 5,
    maxItems: 50,
    complexity: 3,
    renderAs: 'scatter',
  },
};
