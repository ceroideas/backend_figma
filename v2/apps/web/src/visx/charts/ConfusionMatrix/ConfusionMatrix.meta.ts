import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ConfusionMatrix.data';

export const meta: ChartMeta = {
  id: 'confusionmatrix',
  category: 'heatmap',
  comparison: ['frequency'],
  title: 'Confusion Matrix',
  subtitle: 'Classification results grid for ML model evaluation',
  componentName: 'ConfusionMatrix',
  getData: toExportRows,
  order: 92,
  tamboDescription: 'Visualizes classification model performance as a color-coded matrix where rows represent actual classes and columns represent predicted classes. Cell intensity encodes prediction count, with diagonal cells showing correct predictions and off-diagonal cells showing misclassifications. Ideal for evaluating machine learning model accuracy across multiple categories.',
  recommendation: {
    intents: ['compare', 'relationship'],
    shapes: ['matrix'],
    minItems: 4,
    maxItems: 100,
    complexity: 2,
    renderAs: 'bar',
  },
};
