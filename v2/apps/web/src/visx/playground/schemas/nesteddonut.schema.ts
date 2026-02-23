import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const nesteddonutSchema: ChartSchema = {
  chartType: 'nesteddonut',
  styleControls: [
    { key: 'arcStroke', label: 'Arc separator color', category: 'Colors', type: 'color' },
    { key: 'arcStrokeWidth', label: 'Arc separator width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'centerHoleRatio', label: 'Center hole ratio', category: 'Layout', type: 'number', min: 0.1, max: 0.6, step: 0.05 },
    { key: 'innerRingRatio', label: 'Inner ring ratio', category: 'Layout', type: 'number', min: 0.1, max: 0.4, step: 0.05 },
    { key: 'middleRingRatio', label: 'Middle ring ratio', category: 'Layout', type: 'number', min: 0.1, max: 0.4, step: 0.05 },
    { key: 'outerRingRatio', label: 'Outer ring ratio', category: 'Layout', type: 'number', min: 0.1, max: 0.4, step: 0.05 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const arcVariants: Variants = {
      hidden: { opacity: 0, scale: 0.7 },
      visible: (ctx: { ring: number; index: number }) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: ctx.ring * 0.6 + ctx.index * 0.05,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    const centerTextVariants: Variants = {
      hidden: { opacity: 0, scale: 0.6 },
      visible: {
        opacity: 1,
        scale: 1,
        transition: { delay: 0.3, duration: duration * 0.83, ease: [0.25, 0.1, 0.25, 1] },
      },
    };
    return { arcVariants, centerTextVariants };
  },
};
