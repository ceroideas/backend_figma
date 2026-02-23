import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ForestPlot.data';

export const meta: ChartMeta = {
  id: 'forestplot',
  category: 'dot-plot',
  comparison: ['item'],
  title: 'Meta-Analysis Results',
  subtitle: 'Forest plot with confidence intervals and weighted overall effect',
  componentName: 'ForestPlot',
  getData: toExportRows,
  order: 95,
  tamboDescription: 'Visualizes meta-analysis results as a forest plot where each study is a point estimate with horizontal confidence interval whiskers, sized by study weight, and a summary diamond shows the pooled effect. Ideal for comparing effect sizes across clinical trials, research studies, or any systematic review requiring visual synthesis of multiple estimates.',
  recommendation: { intents: ['compare', 'deviation'], shapes: ['categorical', 'range'], minItems: 3, maxItems: 30, complexity: 2, renderAs: 'lollipop' },
};
