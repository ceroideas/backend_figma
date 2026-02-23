import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './HexbinPlot.data';

export const meta: ChartMeta = {
  id: 'hexbin',
  category: 'scatter-plot',
  comparison: ['frequency', 'correlation'],
  title: 'Spatial Aggregation',
  subtitle: 'Hexbin plot showing point density as colored hexagonal bins',
  componentName: 'HexbinPlot',
  getData: toExportRows,
  order: 75,
  tamboDescription: 'Hexagonal binning plot that aggregates scatter points into hexagonal cells colored by density. Ideal for large datasets with many overlapping points where a standard scatter plot would be unreadable. Shows spatial distribution and clusters using X/Y numeric coordinates, with color intensity indicating point concentration per bin.',
  recommendation: { intents: ['distribution', 'relationship'], shapes: ['xy', 'distribution'], minItems: 20, maxItems: 1000, complexity: 3, renderAs: 'scatter' },
};
