import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ROCCurveChart.data';

export const meta: ChartMeta = {
  id: 'roccurve',
  category: 'line-chart',
  comparison: ['correlation'],
  title: 'Model ROC Curve',
  subtitle: 'Receiver operating characteristic curve with AUC for classifier evaluation',
  componentName: 'ROCCurveChart',
  getData: toExportRows,
  order: 96,
  tamboDescription: 'ROC curve for machine learning model evaluation showing true positive vs false positive rate with area under curve',
  recommendation: {
    intents: ['relationship'],
    shapes: ['xy'],
    minItems: 5,
    maxItems: 100,
    complexity: 2,
    renderAs: 'area',
  },
};
