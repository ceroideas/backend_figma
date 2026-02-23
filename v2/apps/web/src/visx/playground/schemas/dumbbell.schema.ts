import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const dumbbellSchema: ChartSchema = {
  chartType: 'dumbbell',
  styleControls: [
    { key: 'dumbbell.dotRadius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'dumbbell.lineWidth', label: 'Connector line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.8, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.24, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.08;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const dumbbellLineVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (i: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease },
      }),
    };

    const dumbbellDotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger + 0.3, duration: duration * 0.67, ease },
      }),
    };

    return { dumbbellLineVariants, dumbbellDotVariants };
  },
};
