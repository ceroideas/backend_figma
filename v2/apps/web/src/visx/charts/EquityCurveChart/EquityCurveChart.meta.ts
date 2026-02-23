import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './EquityCurveChart.data';

export const meta: ChartMeta = {
  id: 'equitycurve',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'Portfolio Performance',
  subtitle: 'Equity curve with drawdown overlay',
  componentName: 'EquityCurveChart',
  getData: toExportRows,
  order: 203,
  tags: ['finance'],
  recommendation: { intents: ['trend'], shapes: ['timeseries'], minItems: 10, maxItems: 500, complexity: 2, renderAs: 'area' },
  tamboDescription: 'Tracks portfolio value (NAV) over time with a drawdown overlay showing peak-to-trough declines, ideal for investment performance analysis and risk assessment',
};
