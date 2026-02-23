import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const dotstripSchema: ChartSchema = {
  chartType: 'dotstrip',
  styleControls: [
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 10, step: 0.5 },
    { key: 'mean.size', label: 'Mean marker size', category: 'Layout', type: 'number', min: 4, max: 20, step: 1 },
    { key: 'mean.strokeWidth', label: 'Mean stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.05, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.06, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.35;
    const stagger = (params.stagger as number) ?? 0.02;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 0.7,
        transition: { delay: i * stagger, duration, ease },
      }),
    };

    const meanVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.8 + i * 0.15, duration, ease },
      }),
    };

    return { dotVariants, meanVariants };
  },
};
