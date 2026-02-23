import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './GEMcKinseyChart.data';

export const meta: ChartMeta = {
  id: 'gemckinsey',
  category: 'heatmap',
  comparison: ['framework'],
  title: 'Portfolio Strategy',
  subtitle: 'GE-McKinsey matrix \u2014 industry attractiveness vs competitive strength',
  componentName: 'GEMcKinseyChart',
  getData: toExportRows,
  tags: ['strategy', 'consulting'],
  order: 216,
  recommendation: { intents: ['compare', 'relationship'], shapes: ['xy', 'categorical'], minItems: 3, maxItems: 20, complexity: 3, renderAs: 'scatter' },
  tamboDescription: 'Plots business units on a 3\u00d73 strategic matrix with industry attractiveness on the Y-axis and competitive strength on the X-axis. Bubble size encodes revenue. Colored zones (green/amber/red) indicate Invest/Grow, Selective, or Harvest/Divest actions. Use for corporate portfolio strategy, comparing business units across two strategic dimensions to guide resource allocation decisions.',
};
