import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const progressSchema: ChartSchema = {
  chartType: 'progress',
  styleControls: [
    { key: 'backgroundRing', label: 'Background ring color', category: 'Colors', type: 'color' },
    { key: 'ringWidth', label: 'Ring width', category: 'Layout', type: 'number', min: 4, max: 32, step: 1 },
    { key: 'ringGap', label: 'Ring gap', category: 'Layout', type: 'number', min: 0, max: 24, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.8;
    const stagger = (params.stagger as number) ?? 0.15;
    const arcVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (i: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: {
            delay: i * stagger,
            duration,
            ease: [0.25, 0.1, 0.25, 1],
          },
          opacity: {
            delay: i * stagger,
            duration: duration * 0.37,
            ease: 'easeOut',
          },
        },
      }),
    };
    const centerTextVariants: Variants = {
      hidden: { opacity: 0, scale: 0.7 },
      visible: {
        opacity: 1,
        scale: 1,
        transition: { delay: 0.6, duration: duration * 0.75, ease: 'easeOut' },
      },
    };
    return { arcVariants, centerTextVariants };
  },
};
