import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './SectorRotationChart.data';

export const meta: ChartMeta = {
  id: 'sectorrotation',
  category: 'scatter-plot',
  comparison: ['time-series', 'correlation'],
  title: 'Sector Rotation',
  subtitle: 'Relative strength quadrant analysis of market sectors',
  componentName: 'SectorRotationChart',
  getData: toExportRows,
  order: 247,
  tags: ['finance', 'portfolio'],
  tamboDescription: 'Plots market sectors on a four-quadrant grid (Leading, Weakening, Lagging, Improving) using relative performance vs momentum axes with bubble sizing by market-cap weight, ideal for rotational analysis and identifying which sectors are gaining or losing strength in a portfolio.',
  recommendation: {
    intents: ['trend', 'compare'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 4,
    maxItems: 30,
    complexity: 3,
    renderAs: 'scatter',
  },
};
