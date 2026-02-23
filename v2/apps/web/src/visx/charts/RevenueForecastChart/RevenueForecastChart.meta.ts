import type { ChartMeta } from '@core/types';
import { toExportRows } from './RevenueForecastChart.data';

export const meta: ChartMeta = {
  id: 'revenue-forecast',
  category: 'area-chart',
  comparison: ['time-series', 'frequency'],
  title: 'Revenue Forecast v2',
  subtitle: 'Core-first fan chart with confidence bands — CartesianFrame + AnimatedElement',
  componentName: 'RevenueForecastChart',
  getData: toExportRows,
  order: 2,
  tamboDescription: 'Core-first rewrite of the fan/forecast chart. Uses CartesianFrame for Cartesian boilerplate, AnimatedElement for motion wrappers, and DropLine for crosshair — demonstrating minimal custom code with the core infrastructure.',
  recommendation: { intents: ['trend', 'distribution'], shapes: ['timeseries', 'multi-series'], minItems: 5, maxItems: 50, complexity: 3, renderAs: 'area' },
};
