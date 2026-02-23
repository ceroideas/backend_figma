import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './FiveForcesChart.data';

export const meta: ChartMeta = {
  id: 'fiveforces',
  category: 'radar-chart',
  comparison: ['framework'],
  title: 'Industry Competitive Analysis',
  subtitle: "Porter's Five Forces framework assessment",
  componentName: 'FiveForcesChart',
  getData: toExportRows,
  tags: ['strategy', 'consulting'],
  order: 217,
  tamboDescription: "Visualizes Porter's Five Forces competitive analysis as a radar/spider diagram with five axes (Rivalry, Buyer Power, Substitutes, Supplier Power, New Entrants). Each force is scored 1–5 and color-coded by threat level. Ideal for strategic industry assessments and competitive landscape analysis.",
  recommendation: { intents: ['compare'], shapes: ['categorical'], minItems: 5, maxItems: 5, complexity: 3, renderAs: 'radar' },
};
