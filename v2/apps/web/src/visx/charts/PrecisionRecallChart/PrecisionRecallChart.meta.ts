import type { ChartMeta } from '@core/types';
import { toExportRows } from './PrecisionRecallChart.data';

export const meta: ChartMeta = {
  id: 'precisionrecall',
  category: 'line-chart',
  comparison: ['correlation'],
  title: 'Precision-Recall Curve',
  subtitle: 'Trade-off between precision and recall with AUC shading',
  componentName: 'PrecisionRecallChart',
  getData: toExportRows,
  order: 180,
  reviewed: false,
  tamboDescription: 'Multi-model precision-recall curves with AUC shading for classifier comparison on imbalanced datasets',
  recommendation: {
    intents: ['compare', 'relationship'],
    shapes: ['xy', 'multi-series'],
    minItems: 10,
    maxItems: 200,
    complexity: 3,
    renderAs: 'line',
  },
};
