import type { ChartMeta } from '@core/types';
import { toExportRows } from './QuantileDotPlot.data';

export const meta: ChartMeta = {
  id: 'quantile-dot',
  category: 'unit-chart',
  comparison: ['component', 'item'],
  title: 'Treatment Efficacy',
  subtitle: 'Quantile dot plot showing probability as discrete dots in 10x10 grid',
  componentName: 'QuantileDotPlot',
  getData: toExportRows,
  order: 100,
  tamboDescription: 'Probability visualization using discrete dots in a 10x10 grid. Research shows this is the most effective uncertainty visualization for lay audiences. N filled dots out of 100 = probability. Supports 1-3 side-by-side scenarios for comparison.',
  recommendation: {
    intents: ['compare', 'composition'],
    shapes: ['categorical'],
    minItems: 1,
    maxItems: 3,
    complexity: 1,
    renderAs: 'bar',
  },
  performanceProfile: {
    maxItems: 3,
    renderTech: 'svg',
    complexity: 'low',
  },
  a11y: {
    screenReaderStrategy: 'summary',
    colorSafeModes: ['label', 'pattern'],
    reducedMotionSupport: true,
    keyboardNavigable: false,
  },
  missingness: 'none',
};
