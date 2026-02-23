import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './YieldCurveChart.data';

export const meta: ChartMeta = {
  id: 'yieldcurve',
  category: 'line-chart',
  comparison: ['time-series'],
  title: 'US Treasury Yield Curve',
  subtitle: 'Term structure of interest rates across maturities',
  componentName: 'YieldCurveChart',
  getData: toExportRows,
  order: 202,
  tags: ['finance'],
  tamboDescription: 'Compares bond yield curves across different maturities (1M to 30Y), showing how interest rates vary by term length. Ideal for visualizing the term structure of interest rates, spotting inversions, and comparing current vs historical yield environments.',
  recommendation: {
    intents: ['trend', 'compare'],
    shapes: ['timeseries', 'multi-series'],
    minItems: 5,
    maxItems: 30,
    complexity: 2,
    renderAs: 'line',
  },
};
