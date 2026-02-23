import type { ChartSchema } from '../playground.types';

export const revenueForecastSchema: ChartSchema = {
  chartType: 'revenue-forecast',
  styleControls: [
    { key: 'historyLine', label: 'History line color', category: 'Colors', type: 'color' },
    { key: 'medianLine', label: 'Median line color', category: 'Colors', type: 'color' },
    { key: 'band1Fill', label: 'Band 1 fill (68% CI)', category: 'Colors', type: 'color' },
    { key: 'band2Fill', label: 'Band 2 fill (90% CI)', category: 'Colors', type: 'color' },
    { key: 'band3Fill', label: 'Band 3 fill (95% CI)', category: 'Colors', type: 'color' },
    { key: 'forecastDividerStroke', label: 'Divider color', category: 'Colors', type: 'color' },
    { key: 'grid.stroke', label: 'Grid color', category: 'Colors', type: 'color' },
    { key: 'historyLineWidth', label: 'History line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'medianLineWidth', label: 'Median line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.clipDuration', label: 'Reveal duration', category: 'Animation', type: 'number', min: 0.5, max: 5, step: 0.1 },
    { key: 'motion.bandStagger', label: 'Band stagger', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.05 },
  ],
  buildVariants: () => ({}),
};
