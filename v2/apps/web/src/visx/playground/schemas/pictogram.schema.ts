import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const pictogramSchema: ChartSchema = {
  chartType: 'pictogram',
  styleControls: [
    { key: 'activeColor', label: 'Active icon color', category: 'Colors', type: 'color' },
    { key: 'inactiveColor', label: 'Inactive icon color', category: 'Colors', type: 'color' },
    { key: 'iconBaseWidth', label: 'Icon base width', category: 'Layout', type: 'number', min: 4, max: 20, step: 1 },
    { key: 'iconBaseHeight', label: 'Icon base height', category: 'Layout', type: 'number', min: 8, max: 32, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.05, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.1, step: 0.002 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.35;
    const stagger = (params.stagger as number) ?? 0.018;
    const iconVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { iconVariants };
  },
};
