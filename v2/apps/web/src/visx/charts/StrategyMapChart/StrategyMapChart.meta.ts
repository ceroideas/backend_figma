import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './StrategyMapChart.data';

export const meta: ChartMeta = {
  id: 'strategymap',
  category: 'network-graph',
  comparison: ['network'],
  title: 'Strategy Map',
  subtitle: 'Balanced scorecard cause-effect linkages across perspectives',
  componentName: 'StrategyMapChart',
  getData: toExportRows,
  order: 222,
  tamboDescription: 'Visualizes Balanced Scorecard strategy maps with swim lanes for four perspectives (Financial, Customer, Internal Process, Learning & Growth). Objective nodes are connected by causal arrows showing how lower-level initiatives drive higher-level outcomes. Ideal for strategic planning, KPI alignment, and communicating organizational strategy.',
  tags: ['strategy', 'consulting'],
  recommendation: {
    intents: ['flow', 'relationship'],
    shapes: ['hierarchical', 'flow'],
    minItems: 5,
    maxItems: 25,
    complexity: 4,
    renderAs: 'treemap',
  },
};
