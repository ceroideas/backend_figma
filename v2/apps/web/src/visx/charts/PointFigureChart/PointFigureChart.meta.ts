import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './PointFigureChart.data';

export const meta: ChartMeta = {
  id: 'pointfigure',
  category: 'glyph-chart',
  comparison: ['time-series'],
  title: 'Supply & Demand',
  subtitle: 'Point & figure chart showing X and O columns for price patterns',
  componentName: 'PointFigureChart',
  getData: toExportRows,
  tamboDescription: 'Visualizes price movement patterns using columns of X (bullish) and O (bearish) symbols that filter out minor fluctuations, ideal for identifying support/resistance levels, trend reversals, and supply-demand zones in financial time-series data',
  order: 73,
  recommendation: {
    intents: ['trend'],
    shapes: ['timeseries'],
    minItems: 10,
    maxItems: 200,
    complexity: 4,
    renderAs: 'scatter',
  },
};
