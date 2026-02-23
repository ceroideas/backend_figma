import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const treemapSchema: ChartSchema = {
  chartType: 'treemap',
  styleControls: [
    { key: 'groupColors.Frontend', label: 'Frontend color', category: 'Colors', type: 'color' },
    { key: 'groupColors.Backend', label: 'Backend color', category: 'Colors', type: 'color' },
    { key: 'groupColors.Database', label: 'Database color', category: 'Colors', type: 'color' },
    { key: 'groupColors.DevOps', label: 'DevOps color', category: 'Colors', type: 'color' },
    { key: 'textColor', label: 'Text color', category: 'Colors', type: 'color' },
    { key: 'padding', label: 'Padding', category: 'Layout', type: 'number', min: 0, max: 10, step: 1 },
    { key: 'fontSize', label: 'Font size', category: 'Typography', type: 'number', min: 8, max: 18, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.04;
    const blockVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { blockVariants };
  },
};
