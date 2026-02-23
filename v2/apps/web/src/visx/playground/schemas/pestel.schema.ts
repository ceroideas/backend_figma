import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const pestelSchema: ChartSchema = {
  chartType: 'pestel',
  styleControls: [
    { key: 'bar.height', label: 'Bar height', category: 'Layout', type: 'number', min: 12, max: 48, step: 2 },
    { key: 'bar.gap', label: 'Bar gap', category: 'Layout', type: 'number', min: 4, max: 32, step: 2 },
    { key: 'bar.radius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 4 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.1;
    const barVariants: Variants = {
      hidden: { scaleX: 0, opacity: 0 },
      visible: (i: number) => ({
        scaleX: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0, x: -8 },
      visible: (i: number) => ({
        opacity: 1,
        x: 0,
        transition: { delay: 0.1 + i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const ratingVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.3 + i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { barVariants, labelVariants, ratingVariants };
  },
};
