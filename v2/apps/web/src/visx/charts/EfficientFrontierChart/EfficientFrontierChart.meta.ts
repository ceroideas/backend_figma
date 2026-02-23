import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './EfficientFrontierChart.data';

export const meta: ChartMeta = {
  id: 'efficientfrontier',
  category: 'scatter-plot',
  comparison: ['correlation'],
  title: 'Portfolio Optimization',
  subtitle: 'Efficient frontier showing risk-return tradeoff across portfolios',
  componentName: 'EfficientFrontierChart',
  getData: toExportRows,
  order: 201,
  tags: ['finance'],
  tamboDescription: 'Visualizes the efficient frontier curve in modern portfolio theory, plotting portfolio risk (standard deviation) against expected return. Shows the optimal set of portfolios that offer the highest return for each level of risk, the capital market line, and the tangency portfolio. Ideal for investment analysis and portfolio optimization.',
  recommendation: { intents: ['relationship'], shapes: ['xy'], minItems: 5, maxItems: 50, complexity: 3, renderAs: 'scatter' },
};
