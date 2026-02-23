import type { ChartSchema } from '../playground.types';

export const brushSchema: ChartSchema = {
  chartType: 'brush',
  styleControls: [
    { key: 'lineColor', label: 'Line color', category: 'Colors', type: 'color' },
    { key: 'gradientFrom', label: 'Gradient start', category: 'Colors', type: 'color' },
    { key: 'brushLineColor', label: 'Brush line color', category: 'Colors', type: 'color' },
    { key: 'brushSelectionStroke', label: 'Selection stroke', category: 'Colors', type: 'color' },
    { key: 'brushHandleColor', label: 'Handle color', category: 'Colors', type: 'color' },
    { key: 'grid.stroke', label: 'Grid color', category: 'Colors', type: 'color' },
    { key: 'lineWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'brushHeight', label: 'Brush height', category: 'Layout', type: 'number', min: 24, max: 100, step: 4 },
    { key: 'gapBetween', label: 'Gap between charts', category: 'Layout', type: 'number', min: 0, max: 40, step: 2 },
  ],
  motionControls: [
    { key: 'motion.mainDuration', label: 'Main reveal duration', category: 'Animation', type: 'number', min: 0.5, max: 4, step: 0.1 },
    { key: 'motion.brushDuration', label: 'Brush reveal duration', category: 'Animation', type: 'number', min: 0.5, max: 4, step: 0.1 },
  ],
  buildVariants: () => ({}),
};
