import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const lollipopSchema: ChartSchema = {
  chartType: 'lollipop',
  styleControls: [
    { key: 'lollipop.stemColor', label: 'Stem color', category: 'Colors', type: 'color' },
    { key: 'lollipop.dotColor', label: 'Dot color', category: 'Colors', type: 'color' },
    { key: 'lollipop.dotRadius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 16, step: 1 },
    { key: 'lollipop.stemWidth', label: 'Stem width', category: 'Layout', type: 'number', min: 0.5, max: 8, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.24, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.08;

    const stemVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'left' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'left',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const dotVariants: Variants = {
      hidden: { scale: 0 },
      visible: (i: number) => ({
        scale: 1,
        transition: { delay: i * stagger + 0.25, duration: duration * 0.75, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { stemVariants, dotVariants };
  },
};
