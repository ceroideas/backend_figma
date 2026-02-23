import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const renkoSchema: ChartSchema = {
  chartType: 'renko',
  styleControls: [
    { key: 'brick.up', label: 'Up brick color', category: 'Colors', type: 'color' },
    { key: 'brick.down', label: 'Down brick color', category: 'Colors', type: 'color' },
    { key: 'brick.upStroke', label: 'Up brick stroke', category: 'Colors', type: 'color' },
    { key: 'brick.downStroke', label: 'Down brick stroke', category: 'Colors', type: 'color' },
    { key: 'brick.strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'brick.borderRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'brick.opacity', label: 'Brick opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.05;
    const brickVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { brickVariants };
  },
};
