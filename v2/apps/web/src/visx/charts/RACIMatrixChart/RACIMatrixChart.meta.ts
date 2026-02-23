import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './RACIMatrixChart.data';

export const meta: ChartMeta = {
  id: 'racimatrix',
  category: 'heatmap',
  comparison: ['framework'],
  title: 'RACI Assignment',
  subtitle: 'Responsibility assignment matrix for key deliverables',
  componentName: 'RACIMatrixChart',
  getData: toExportRows,
  order: 234,
  tags: ['strategy', 'consulting'],
  tamboDescription: 'Displays a RACI responsibility assignment matrix mapping activities to roles with color-coded cells for Responsible, Accountable, Consulted, and Informed designations. Ideal for project management and governance clarity across cross-functional teams.',
  recommendation: {
    intents: ['compare'],
    shapes: ['matrix', 'categorical'],
    minItems: 4,
    maxItems: 50,
    complexity: 2,
    renderAs: 'bar',
  },
};
