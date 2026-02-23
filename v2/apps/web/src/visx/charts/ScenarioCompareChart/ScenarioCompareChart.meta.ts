import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ScenarioCompareChart.data';

export const meta: ChartMeta = {
  id: 'scenariocompare',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'Scenario Analysis',
  subtitle: 'Financial projections across base, bull and bear cases',
  componentName: 'ScenarioCompareChart',
  getData: toExportRows,
  order: 240,
  tamboDescription: 'Compares financial metrics across bear, base, and bull scenarios as grouped bars, showing how projections like revenue, EBITDA, and cash flow vary under pessimistic, expected, and optimistic assumptions — ideal for sensitivity analysis and scenario planning.',
  tags: ['finance', 'analytics'],
  recommendation: {
    intents: ['compare'],
    shapes: ['categorical', 'multi-series'],
    minItems: 3,
    maxItems: 15,
    complexity: 2,
    renderAs: 'bar',
  },
};
