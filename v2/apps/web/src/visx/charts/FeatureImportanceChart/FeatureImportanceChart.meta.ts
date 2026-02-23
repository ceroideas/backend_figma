import type { ChartMeta } from '@core/types';
import { toExportRows } from './FeatureImportanceChart.data';

export const meta: ChartMeta = {
  id: 'featureimportance',
  category: 'bar-chart',
  comparison: ['item', 'correlation'],
  title: 'Feature Importance',
  subtitle: 'SHAP-style ranked feature contributions to model predictions',
  componentName: 'FeatureImportanceChart',
  getData: toExportRows,
  order: 178,
  reviewed: false,
  tamboDescription: 'Horizontal diverging bar chart showing SHAP-style feature importance with positive and negative contributions ranked by absolute impact',
  recommendation: {
    intents: ['ranking', 'compare'],
    shapes: ['categorical', 'ranking'],
    minItems: 3,
    maxItems: 30,
    complexity: 2,
    renderAs: 'horizontalbar',
  },
};
