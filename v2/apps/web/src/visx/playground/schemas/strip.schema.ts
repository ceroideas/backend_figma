import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const stripSchema: ChartSchema = {
  chartType: 'strip',
  styleControls: [
    { key: 'medianLine.stroke', label: 'Median line color', category: 'Colors', type: 'color' },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 12, step: 0.5 },
    { key: 'dot.opacity', label: 'Dot opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'medianLine.strokeWidth', label: 'Median stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.1, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.3;

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (ctx: { catIndex: number; dotIndex: number }) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: ctx.catIndex * 0.2 + ctx.dotIndex * 0.02,
          duration,
          ease: [0.34, 1.56, 0.64, 1],
        },
      }),
    };

    return { dotVariants };
  },
};
