import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DotStripChart.data';

export const meta: ChartMeta = {
  id: 'dotstrip',
  category: 'strip-plot',
  comparison: ['frequency'],
  title: 'Treatment Response Distribution',
  subtitle: 'Strip plot with jittered dots and mean markers per category',
  componentName: 'DotStripChart',
  getData: toExportRows,
  order: 94,
  tamboDescription: 'Dot strip plot showing individual data points with jitter and mean/median markers for category comparison',
  recommendation: { intents: ['distribution', 'compare'], shapes: ['distribution', 'categorical'], minItems: 5, maxItems: 100, complexity: 2, renderAs: 'scatter' },
};
