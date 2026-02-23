import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const dotmatrixSchema: ChartSchema = {
  chartType: 'dotmatrix',
  styleControls: [
    { key: 'dotGap', label: 'Dot gap', category: 'Layout', type: 'number', min: 0, max: 10, step: 1 },
    { key: 'hoverScale', label: 'Hover scale', category: 'Layout', type: 'number', min: 1, max: 2, step: 0.05 },
    { key: 'titleLabel.fontSize', label: 'Title font size', category: 'Typography', type: 'number', min: 10, max: 20, step: 1 },
    { key: 'legendLabel.fontSize', label: 'Legend font size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 0.75, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.045, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.25;
    const stagger = (params.stagger as number) ?? 0.015;
    const ease: any = [0.34, 1.56, 0.64, 1];

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease },
      }),
    };

    return { dotVariants };
  },
};
