import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './BCGMatrix.data';

export const meta: ChartMeta = {
  id: 'bcgmatrix',
  category: 'scatter-plot',
  comparison: ['framework'],
  title: 'Growth-Share Matrix',
  subtitle: 'BCG matrix plotting business units by market growth and relative share',
  componentName: 'BCGMatrix',
  tamboDescription: 'BCG Growth-Share Matrix plotting business units as bubbles across four quadrants (Stars, Cash Cows, Question Marks, Dogs) based on relative market share and market growth rate, with bubble size encoding revenue',
  getData: toExportRows,
  order: 78,
  recommendation: {
    intents: ['compare', 'relationship'],
    shapes: ['xy', 'categorical'],
    minItems: 2,
    maxItems: 20,
    complexity: 3,
    renderAs: 'scatter',
  },
};
