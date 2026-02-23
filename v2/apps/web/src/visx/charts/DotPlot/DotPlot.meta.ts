import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './DotPlot.data';

export const meta: ChartMeta = {
  id: 'dotplot',
  category: 'dot-plot',
  comparison: ['item'],
  title: 'Innovation Index',
  subtitle: 'Cleveland dot plot comparing country scores across two years',
  componentName: 'DotPlot',
  getData: toExportRows,
  order: 39,
  recommendation: { intents: ['compare', 'distribution'], shapes: ['categorical'], minItems: 3, maxItems: 30, complexity: 2, renderAs: 'scatter' },
  tamboDescription: 'Compares two numeric values per category using paired dots connected by a line, ideal for showing changes or differences between two time periods or conditions across items',
};
