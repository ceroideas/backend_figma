import type { ChartSchema } from '../playground.types';

export const scatterSchema: ChartSchema = {
  chartType: 'scatter',
  styleControls: [
    { key: 'categories.A.color', label: 'Category A color', category: 'Colors', type: 'color' },
    { key: 'categories.B.color', label: 'Category B color', category: 'Colors', type: 'color' },
    { key: 'categories.C.color', label: 'Category C color', category: 'Colors', type: 'color' },
    { key: 'grid.stroke', label: 'Grid color', category: 'Colors', type: 'color' },
    { key: 'dot.opacity', label: 'Dot opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'dot.minRadius', label: 'Min radius', category: 'Layout', type: 'number', min: 1, max: 10, step: 1 },
    { key: 'dot.maxRadius', label: 'Max radius', category: 'Layout', type: 'number', min: 8, max: 30, step: 1 },
    { key: 'dot.strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Legend', type: 'number', min: 8, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.01 },
  ],
  buildVariants: () => ({}),
};
