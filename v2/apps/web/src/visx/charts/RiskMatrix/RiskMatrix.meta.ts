import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RiskMatrix.data';

export const meta: ChartMeta = {
  id: 'riskmatrix',
  category: 'heatmap',
  comparison: ['framework'],
  title: 'Risk Assessment',
  subtitle: '5x5 likelihood-impact heatmap with color-coded severity',
  componentName: 'RiskMatrix',
  getData: toExportRows,
  order: 88,
  recommendation: {
    intents: ['compare', 'relationship'],
    shapes: ['matrix', 'categorical'],
    minItems: 2,
    maxItems: 25,
    complexity: 3,
    renderAs: 'scatter',
  },
};
