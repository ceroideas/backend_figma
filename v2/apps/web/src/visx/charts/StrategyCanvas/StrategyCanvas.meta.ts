import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './StrategyCanvas.data';

export const meta: ChartMeta = {
  id: 'strategycanvas',
  category: 'line-chart',
  comparison: ['item'],
  title: 'Strategy Canvas',
  subtitle: 'Blue Ocean value curves comparing competitive positioning across strategic factors',
  componentName: 'StrategyCanvas',
  tamboDescription: 'Compares competitive positioning across strategic factors using value curves, ideal for Blue Ocean strategy analysis where multiple competitors are rated on shared dimensions like price, quality, and innovation',
  getData: toExportRows,
  order: 77,
  recommendation: {
    intents: ['compare'],
    shapes: ['categorical', 'multi-series'],
    minItems: 3,
    maxItems: 12,
    complexity: 3,
    renderAs: 'line',
  },
};
