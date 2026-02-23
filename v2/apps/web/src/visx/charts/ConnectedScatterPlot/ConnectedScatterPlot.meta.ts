import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './ConnectedScatterPlot.data';

export const meta: ChartMeta = {
  id: 'connectedscatter',
  category: 'connected-scatter-plot',
  comparison: ['correlation', 'time-series'],
  title: 'Economic Trajectory',
  subtitle: 'Connected scatter plot tracing GDP growth vs unemployment over 15 years',
  componentName: 'ConnectedScatterPlot',
  getData: toExportRows,
  order: 51,
  tamboDescription: 'Visualizes the trajectory of two continuous variables over time by connecting sequential scatter points with a directed path. Ideal for revealing how the relationship between two metrics (e.g. GDP growth vs unemployment) evolves through cycles, showing temporal direction with arrows and labelling notable turning points.',
  recommendation: {
    intents: ['relationship', 'trend'],
    shapes: ['xy', 'timeseries'],
    minItems: 3,
    maxItems: 50,
    complexity: 2,
    renderAs: 'scatter',
  },
};
