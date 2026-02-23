import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SimulationHistChart.data';

export const meta: ChartMeta = {
  id: 'simulationhist',
  category: 'histogram',
  comparison: ['frequency'],
  title: 'Monte Carlo Simulation',
  subtitle: 'Distribution of 10,000 simulated NPV outcomes',
  componentName: 'SimulationHistChart',
  getData: toExportRows,
  order: 246,
  tags: ['finance', 'analytics'],
  tamboDescription: 'Displays the frequency distribution of Monte Carlo simulation outcomes as a histogram with percentile markers (P5, P50, P95), mean line, and confidence band, ideal for visualizing NPV distributions, risk analysis, and probability assessments in financial modeling',
  recommendation: {
    intents: ['distribution'],
    shapes: ['distribution'],
    minItems: 20,
    maxItems: 1000,
    complexity: 2,
    renderAs: 'histogram',
  },
};
