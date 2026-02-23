import type { ChartSchema } from '../playground.types';

export const areaSchema: ChartSchema = {
  chartType: 'area',
  styleControls: [
    { key: 'lineColor', label: 'Line color', category: 'Colors', type: 'color' },
    { key: 'gradientFrom', label: 'Gradient start', category: 'Colors', type: 'color' },
    { key: 'gradientTo', label: 'Gradient end', category: 'Colors', type: 'color' },
    { key: 'grid.stroke', label: 'Grid color', category: 'Colors', type: 'color' },
    { key: 'lineWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'gradientFromOpacity', label: 'Gradient start opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.01 },
    { key: 'gradientToOpacity', label: 'Gradient end opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.01 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.clipDuration', label: 'Reveal duration', category: 'Animation', type: 'number', min: 0.5, max: 4, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.clipDuration as number) ?? 1.8;
    return {
      clipTransition: { duration, ease: [0.25, 0.1, 0.25, 1] },
    };
  },
};
