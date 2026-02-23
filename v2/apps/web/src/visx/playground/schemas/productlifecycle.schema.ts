import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const productlifecycleSchema: ChartSchema = {
  chartType: 'productlifecycle',
  styleControls: [
    { key: 'lineColor', label: 'Line color', category: 'Colors', type: 'color' },
    { key: 'gradientFrom', label: 'Gradient start color', category: 'Colors', type: 'color' },
    { key: 'boundaryStroke', label: 'Boundary line color', category: 'Colors', type: 'color' },
    { key: 'lineWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'gradientFromOpacity', label: 'Gradient start opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'gradientToOpacity', label: 'Gradient end opacity', category: 'Layout', type: 'number', min: 0, max: 0.5, step: 0.01 },
    { key: 'boundaryStrokeWidth', label: 'Boundary stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.5, max: 5, step: 0.1 },
    { key: 'motion.stagger', label: 'Band stagger delay', category: 'Animation', type: 'number', min: 0, max: 1, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.8;
    const stagger = (params.stagger as number) ?? 0.25;
    const clipVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };
    const bandVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { clipVariants, bandVariants };
  },
};
