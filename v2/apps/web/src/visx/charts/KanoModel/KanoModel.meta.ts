import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './KanoModel.data';

export const meta: ChartMeta = {
  id: 'kanomodel',
  category: 'scatter-plot',
  comparison: ['framework'],
  title: 'Kano Analysis',
  subtitle: 'Three-curve model of must-be, performance and delighter satisfaction',
  componentName: 'KanoModel',
  getData: toExportRows,
  order: 91,
  tamboDescription: 'Visualizes the Kano model of customer satisfaction with three characteristic curves: must-be (basic expectations), performance (linear satisfaction), and delighter (unexpected features). Plots implementation level on the x-axis against customer satisfaction on the y-axis, showing how different feature categories affect satisfaction differently. Use when analyzing product feature prioritization or understanding customer satisfaction dynamics.',
  recommendation: { intents: ['compare', 'relationship'], shapes: ['xy', 'categorical'], minItems: 3, maxItems: 20, complexity: 3, renderAs: 'scatter' },
};
