import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ProductLifecycle.data';

export const meta: ChartMeta = {
  id: 'productlifecycle',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Product Lifecycle',
  subtitle: 'S-curve showing sales across introduction, growth, maturity and decline',
  componentName: 'ProductLifecycle',
  getData: toExportRows,
  order: 84,
  tamboDescription: 'Visualizes the classic product lifecycle S-curve showing sales volume across introduction, growth, maturity, and decline phases. Ideal for illustrating how products evolve through market stages, with colored background bands marking each phase and a smooth curve tracing the rise and fall of demand over time.',
  recommendation: {
    intents: ['trend'],
    shapes: ['timeseries', 'categorical'],
    minItems: 3,
    maxItems: 10,
    complexity: 3,
    renderAs: 'line',
  },
};
