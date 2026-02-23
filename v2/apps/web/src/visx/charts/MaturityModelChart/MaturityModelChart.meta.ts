import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './MaturityModelChart.data';

export const meta: ChartMeta = {
  id: 'maturitymodel',
  category: 'heatmap',
  comparison: ['framework'],
  title: 'Digital Maturity',
  subtitle: 'Capability maturity assessment across 6 dimensions',
  componentName: 'MaturityModelChart',
  getData: toExportRows,
  order: 224,
  tags: ['strategy', 'consulting'],
  tamboDescription: 'Radar/spider chart that compares current vs target maturity levels across multiple organizational dimensions (e.g. Strategy, Technology, People). Overlaid polygons with dot markers show gaps between as-is and to-be states, ideal for capability assessments and digital transformation roadmaps.',
  recommendation: {
    intents: ['compare', 'progress'],
    shapes: ['categorical', 'matrix'],
    minItems: 3,
    maxItems: 20,
    complexity: 3,
    renderAs: 'bar',
  },
};
