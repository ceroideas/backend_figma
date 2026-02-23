import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const waffleSchema: ChartSchema = {
  chartType: 'waffle',
  styleControls: [
    { key: 'emptyCellColor', label: 'Empty cell color', category: 'Colors', type: 'color' },
    { key: 'legendLabel.fill', label: 'Legend label color', category: 'Colors', type: 'color' },
    { key: 'cellGap', label: 'Cell gap', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'cellBorderRadius', label: 'Cell border radius', category: 'Layout', type: 'number', min: 0, max: 6, step: 1 },
    { key: 'legendLabel.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.05, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.05, step: 0.002 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.3;
    const stagger = (params.stagger as number) ?? 0.01;

    const cellVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { cellVariants };
  },
};
